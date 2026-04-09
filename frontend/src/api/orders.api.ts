import { apiFetch } from './client';
import { Order } from '../types/models';
import { PaginatedResponse } from '../types/api';

interface CreateOrderPayload {
  items: { variantId: string; quantity: number }[];
  addressId: string;
  paymentMethod: 'PIX' | 'CREDIT_CARD';
  installments?: number;
  cardToken?: string;
  cardholderEmail?: string;
  cardholderName?: string;
  cardIssuerId?: string;
  cardPaymentMethodId?: string;
}

export const ordersApi = {
  create: (data: CreateOrderPayload) =>
    apiFetch<Order>('/orders', { method: 'POST', body: JSON.stringify(data) }),

  getMyOrders: (page = 1) =>
    apiFetch<PaginatedResponse<Order>>(`/orders/my?page=${page}`),

  getById: (id: string) =>
    apiFetch<Order>(`/orders/${id}`),
};
