import { OrderStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { orderRepository } from '../repositories/order.repository';
import { productRepository } from '../repositories/product.repository';
import { addressRepository } from '../repositories/address.repository';
import { paymentService } from './payment.service';
import { AppError } from '../utils/AppError';
import { parsePagination, buildPaginatedResponse } from '../utils/pagination';
import { CreateOrderInput } from '../validators/order.validators';

export const orderService = {
  async createOrder(userId: string, data: CreateOrderInput, userEmail: string, userName: string) {
    // 1. Verify address belongs to user
    const address = await addressRepository.findById(data.addressId, userId);
    if (!address) throw new AppError(404, 'Endereço não encontrado');

    // 2. Fetch all variants and validate stock
    const variantIds = data.items.map((i) => i.variantId);
    const variants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: { product: true },
    });

    const variantMap = new Map(variants.map((v) => [v.id, v]));

    for (const item of data.items) {
      const variant = variantMap.get(item.variantId);
      if (!variant) throw new AppError(422, `Variante ${item.variantId} não encontrada`);
      if (variant.stock < item.quantity) {
        throw new AppError(422, `Estoque insuficiente para "${variant.product.name}" (${variant.size ?? ''} ${variant.color ?? ''})`);
      }
    }

    // 3. Calculate total server-side (never trust frontend)
    const total = data.items.reduce((sum, item) => {
      const variant = variantMap.get(item.variantId)!;
      return sum + Number(variant.product.price) * item.quantity;
    }, 0);

    // 4. Create order atomically (no stock decrement yet)
    const order = await prisma.$transaction(async (tx) => {
      return orderRepository.create(
        {
          userId,
          addressId: data.addressId,
          total,
          paymentMethod: data.paymentMethod,
          items: data.items.map((item) => {
            const variant = variantMap.get(item.variantId)!;
            return {
              productId: variant.productId,
              variantId: item.variantId,
              quantity: item.quantity,
              unitPrice: Number(variant.product.price),
            };
          }),
        },
        tx,
      );
    });

    // 5. Initiate payment
    const orderForPayment = {
      id: order.id,
      total,
      user: { email: userEmail, name: userName },
      items: order.items.map((i) => ({
        product: { name: i.product.name },
        quantity: i.quantity,
        unitPrice: Number(i.unitPrice),
      })),
    };

    let paymentResult;
    if (data.paymentMethod === 'PIX') {
      paymentResult = await paymentService.createPixPayment(orderForPayment);
    } else {
      if (!data.cardToken) throw new AppError(422, 'Token do cartão é obrigatório');
      paymentResult = await paymentService.createCardPayment(orderForPayment, {
        cardToken: data.cardToken,
        installments: data.installments ?? 1,
        paymentMethodId: data.cardPaymentMethodId ?? '',
        issuerId: data.cardIssuerId,
        holderEmail: data.cardholderEmail ?? userEmail,
        holderName: data.cardholderName ?? userName,
      });
    }

    // Update order with payment ID and data
    await orderRepository.updateStatus(order.id, OrderStatus.PENDING, {
      mpPaymentId: paymentResult.mpPaymentId,
      paymentData: paymentResult,
    });

    return { ...order, paymentData: paymentResult };
  },

  async handleWebhook(type: string | undefined, mpPaymentId: string | undefined) {
    // A assinatura já foi validada no controller (utils/mpSignature.ts)
    if (type !== 'payment' || !mpPaymentId) return;

    // Nunca confia só na notificação: consulta o status real na API do Mercado Pago
    const payment = await paymentService.getPayment(mpPaymentId);
    const externalRef = payment.external_reference;
    if (!externalRef) return;

    const order = await orderRepository.findById(externalRef);
    if (!order) return;

    if (payment.status === 'approved') {
      await prisma.$transaction(async (tx) => {
        // IDEMPOTÊNCIA: o Mercado Pago pode mandar a mesma notificação várias vezes.
        // Só muda PENDING -> PAID uma vez; se o pedido já foi processado, count = 0
        // e o estoque NÃO é baixado de novo. Fazer isso num UPDATE condicional
        // (e não num "if" antes) protege também contra duas notificações simultâneas.
        const { count } = await tx.order.updateMany({
          where: { id: order.id, status: OrderStatus.PENDING },
          data: { status: OrderStatus.PAID, mpPaymentId },
        });
        if (count === 0) return;

        // Baixa o estoque de cada item (regra de negócio #1)
        for (const item of order.items) {
          if (item.variantId) {
            await productRepository.decrementStock(item.variantId, item.quantity, tx);
          }
        }
      });
    } else if (payment.status === 'rejected' || payment.status === 'cancelled') {
      // Só cancela pedidos ainda pendentes (não desfaz um pedido já pago)
      await prisma.order.updateMany({
        where: { id: order.id, status: OrderStatus.PENDING },
        data: { status: OrderStatus.CANCELLED, mpPaymentId },
      });
    }
  },

  async getUserOrders(userId: string, query: { page?: string; limit?: string }) {
    const pagination = parsePagination(query);
    const { items, total } = await orderRepository.findByUser(userId, pagination);
    return buildPaginatedResponse(items, total, pagination);
  },

  async getOrderById(id: string, userId: string, role: string) {
    const order = await orderRepository.findById(id);
    if (!order) throw new AppError(404, 'Pedido não encontrado');
    if (role !== 'ADMIN' && order.user.id !== userId) {
      throw new AppError(403, 'Acesso negado');
    }
    return order;
  },

  async getAdminOrders(query: { status?: string; page?: string; limit?: string }) {
    const { OrderStatus } = await import('@prisma/client');
    const pagination = parsePagination(query);
    const status = query.status as OrderStatus | undefined;
    const { items, total } = await orderRepository.findAll({ status }, pagination);
    return buildPaginatedResponse(items, total, pagination);
  },

  async updateStatus(id: string, status: OrderStatus) {
    const order = await orderRepository.findById(id);
    if (!order) throw new AppError(404, 'Pedido não encontrado');
    return orderRepository.updateStatus(id, status);
  },
};