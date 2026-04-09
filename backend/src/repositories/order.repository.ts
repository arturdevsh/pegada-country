import { OrderStatus, Prisma, PrismaClient } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { PaginationParams } from '../utils/pagination';

type TxClient = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

export const orderRepository = {
  async create(
    data: {
      userId: string;
      addressId: string;
      total: number;
      paymentMethod: string;
      items: { productId: string; variantId?: string; quantity: number; unitPrice: number }[];
    },
    tx: TxClient,
  ) {
    return tx.order.create({
      data: {
        userId: data.userId,
        addressId: data.addressId,
        total: data.total,
        paymentMethod: data.paymentMethod,
        items: {
          create: data.items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        },
      },
      include: {
        items: { include: { product: true, variant: true } },
        address: true,
      },
    });
  },

  async findByUser(userId: string, pagination: PaginationParams) {
    const where = { userId };
    const [items, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        skip: pagination.skip,
        take: pagination.take,
        orderBy: { createdAt: 'desc' },
        include: {
          items: { include: { product: { include: { images: { take: 1, orderBy: { order: 'asc' } } } } } },
        },
      }),
      prisma.order.count({ where }),
    ]);
    return { items, total };
  },

  async findById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        address: true,
        items: {
          include: {
            product: { include: { images: { take: 1, orderBy: { order: 'asc' } } } },
            variant: true,
          },
        },
      },
    });
  },

  async findByMpPaymentId(mpPaymentId: string) {
    return prisma.order.findUnique({ where: { mpPaymentId } });
  },

  async findAll(filters: { status?: OrderStatus }, pagination: PaginationParams) {
    const where: Prisma.OrderWhereInput = {
      ...(filters.status ? { status: filters.status } : {}),
    };
    const [items, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        skip: pagination.skip,
        take: pagination.take,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true } },
          items: true,
        },
      }),
      prisma.order.count({ where }),
    ]);
    return { items, total };
  },

  async updateStatus(
    id: string,
    status: OrderStatus,
    extra?: { mpPaymentId?: string; paymentData?: unknown },
    tx?: TxClient,
  ) {
    const client = tx ?? prisma;
    return client.order.update({
      where: { id },
      data: {
        status,
        ...(extra?.mpPaymentId ? { mpPaymentId: extra.mpPaymentId } : {}),
        ...(extra?.paymentData ? { paymentData: extra.paymentData as Prisma.InputJsonValue } : {}),
      },
    });
  },
};