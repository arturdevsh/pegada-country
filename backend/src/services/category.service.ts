import { categoryRepository } from '../repositories/category.repository';
import { AppError } from '../utils/AppError';
import { CreateCategoryInput, UpdateCategoryInput } from '../validators/category.validators';

export const categoryService = {
  async getAll() {
    return categoryRepository.findAll();
  },

  async create(data: CreateCategoryInput) {
    const exists = await categoryRepository.slugExists(data.slug);
    if (exists) throw new AppError(409, 'Slug já está em uso');
    return categoryRepository.create(data);
  },

  async update(id: string, data: UpdateCategoryInput) {
    const category = await categoryRepository.findById(id);
    if (!category) throw new AppError(404, 'Categoria não encontrada');

    if (data.slug && data.slug !== category.slug) {
      const exists = await categoryRepository.slugExists(data.slug);
      if (exists) throw new AppError(409, 'Slug já está em uso');
    }

    return categoryRepository.update(id, data);
  },
};