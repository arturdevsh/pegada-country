import { Prisma, PrismaClient } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { ProductQuery } from '../validators/product.validators';
import { PaginationParams } from '../utils/pagination';

type TxClient = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

function buildOrderBy(sort: ProductQuery['sort']): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case 'price_asc': return { price: 'asc' };
    case 'price_desc': return { price: 'desc' };
    case 'name_asc': return { name: 'asc' };
    default: return { createdAt: 'desc' };
  }
}

export const productRepository = {
  async findMany(filters: ProductQuery, pagination: PaginationParams) {
    const where: Prisma.ProductWhereInput = {
      active: filters.active ?? true,
      ...(filters.category && { category: { slug: filters.category } }),
      ...(filters.q && {
        OR: [
          { name: { contains: filters.q, mode: 'insensitive' } },
          { description: { contains: filters.q, mode: 'insensitive' } },
        ],
      }),
      ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
        ? {
            price: {
              ...(filters.minPrice !== undefined && { gte: filters.minPrice }),
              ...(filters.maxPrice !== undefined && { lte: filters.maxPrice }),
            },
          }
        : {}),
    };

    const [items, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        skip: pagination.skip,
        take: pagination.take,
        orderBy: buildOrderBy(filters.sort),
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { order: 'asc' }, take: 1 },
          _count: { select: { variants: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return { items, total };
  },

  async findBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        images: { orderBy: { order: 'asc' } },
        variants: true,
      },
    });
  },

  async findById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      include: { category: true, images: { orderBy: { order: 'asc' } }, variants: true },
    });
  },

  async slugExists(slug: string) {
    const count = await prisma.product.count({ where: { slug } });
    return count > 0;
  },

  async create(data: {
    name: string;
    slug: string;
    description: string;
    price: number;
    stock: number;
    categoryId: string;
    active: boolean;
    variants?: { size?: string; color?: string; stock: number }[];
  }) {
    const { variants, ...productData } = data;
    return prisma.product.create({
      data: {
        ...productData,
        ...(variants && { variants: { create: variants } }),
      },
      include: { variants: true, images: true, category: true },
    });
  },

  async update(
    id: string,
    data: {
      name?: string;
      slug?: string;
      description?: string;
      price?: number;
      stock?: number;
      categoryId?: string;
      active?: boolean;
    },
  ) {
    return prisma.product.update({ where: { id }, data });
  },

  async softDelete(id: string) {
    return prisma.product.update({ where: { id }, data: { active: false } });
  },

  async addImage(
    productId: string,
    image: { url: string; alt?: string; publicId?: string; order?: number },
  ) {
    return prisma.productImage.create({ data: { productId, ...image } });
  },

  async deleteImage(id: string) {
    return prisma.productImage.delete({ where: { id } });
  },

  async decrementStock(variantId: string, quantity: number, tx: TxClient) {
    return tx.productVariant.update({
      where: { id: variantId },
      data: { stock: { decrement: quantity } },
    });
  },
};