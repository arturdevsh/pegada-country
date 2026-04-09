import { apiFetch, apiUpload } from './client';
import { Product, Category, Order, OrderStatus } from '../types/models';
import { PaginatedResponse } from '../types/api';

export const adminApi = {
  // Products
  createProduct: (data: unknown) =>
    apiFetch<Product>('/admin/products', { method: 'POST', body: JSON.stringify(data) }),

  updateProduct: (id: string, data: unknown) =>
    apiFetch<Product>(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  deleteProduct: (id: string) =>
    apiFetch(`/admin/products/${id}`, { method: 'DELETE' }),

  uploadImages: (productId: string, files: File[]) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));
    return apiUpload(`/admin/products/${productId}/images`, formData);
  },

  deleteImage: (productId: string, imageId: string) =>
    apiFetch(`/admin/products/${productId}/images/${imageId}`, { method: 'DELETE' }),

  // Orders
  getOrders: (status?: string, page = 1) => {
    const params = new URLSearchParams({ page: String(page) });
    if (status) params.set('status', status);
    return apiFetch<PaginatedResponse<Order>>(`/admin/orders?${params}`);
  },

  updateOrderStatus: (id: string, status: OrderStatus) =>
    apiFetch<Order>(`/admin/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),

  // Categories
  createCategory: (data: unknown) =>
    apiFetch<Category>('/admin/categories', { method: 'POST', body: JSON.stringify(data) }),

  updateCategory: (id: string, data: unknown) =>
    apiFetch<Category>(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};
