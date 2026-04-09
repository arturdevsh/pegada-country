import { apiFetch } from './client';
import { Category } from '../types/models';

export const categoriesApi = {
  getAll: () => apiFetch<Category[]>('/categories'),
};
