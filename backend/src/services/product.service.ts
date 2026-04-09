import { productRepository } from '../repositories/product.repository';
import { imageService } from './image.service';
import { AppError } from '../utils/AppError';
import { generateSlug, ensureUniqueSlug } from '../utils/slug';
import { parsePagination, buildPaginatedResponse } from '../utils/pagination';
import { CreateProductInput, UpdateProductInput, ProductQuery } from '../validators/product.validators';

export const productService = {
  async getProducts(query: ProductQuery) {
    const pagination = parsePagination(query);
    const { items, total } = await productRepository.findMany(query, pagination);
    return buildPaginatedResponse(items, total, pagination);
  },

  async getBySlug(slug: string) {
    const product = await productRepository.findBySlug(slug);
    if (!product) throw new AppError(404, 'Produto não encontrado');
    return product;
  },

  async create(data: CreateProductInput) {
    const baseSlug = generateSlug(data.name);
    const slug = await ensureUniqueSlug(baseSlug, (s) => productRepository.slugExists(s));
    return productRepository.create({ ...data, slug });
  },

  async update(id: string, data: UpdateProductInput) {
    const product = await productRepository.findById(id);
    if (!product) throw new AppError(404, 'Produto não encontrado');

    let slug = product.slug;
    if (data.name && data.name !== product.name) {
      const baseSlug = generateSlug(data.name);
      slug = await ensureUniqueSlug(baseSlug, async (s) => {
        const exists = await productRepository.slugExists(s);
        return exists && s !== product.slug;
      });
    }

    return productRepository.update(id, { ...data, slug });
  },

  async delete(id: string) {
    const product = await productRepository.findById(id);
    if (!product) throw new AppError(404, 'Produto não encontrado');
    return productRepository.softDelete(id);
  },

  async addImage(productId: string, file: Express.Multer.File) {
    const product = await productRepository.findById(productId);
    if (!product) throw new AppError(404, 'Produto não encontrado');

    imageService.validate(file);
    const { url, publicId } = await imageService.upload(file.buffer);
    const image = await productRepository.addImage(productId, {
      url,
      publicId,
      alt: file.originalname,
      order: product.images.length,
    });
    return image;
  },

  async deleteImage(imageId: string) {
    const { prisma } = await import('../lib/prisma');
    const image = await prisma.productImage.findUnique({ where: { id: imageId } });
    if (!image) throw new AppError(404, 'Imagem não encontrada');
    if (image.publicId) await imageService.delete(image.publicId);
    return productRepository.deleteImage(imageId);
  },
};