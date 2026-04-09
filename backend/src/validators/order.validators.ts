import { z } from 'zod';
import { OrderStatus } from '@prisma/client';

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().cuid('ID de variante inválido'),
        quantity: z.number().int().min(1, 'Quantidade mínima é 1'),
      }),
    )
    .min(1, 'Pedido deve ter pelo menos 1 item'),
  addressId: z.string().cuid('ID de endereço inválido'),
  paymentMethod: z.enum(['PIX', 'CREDIT_CARD']),
  installments: z.number().int().min(1).max(12).default(1),
  // Card payment fields (only when paymentMethod === 'CREDIT_CARD')
  cardToken: z.string().optional(),
  cardholderEmail: z.string().email().optional(),
  cardholderName: z.string().optional(),
  cardIssuerId: z.string().optional(),
  cardPaymentMethodId: z.string().optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
