import { prisma } from '../lib/prisma';

export const categoryRepository = {
  async findAll() {
    return prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    });
  },

  async findBySlug(slug: string) {
    return prisma.category.findUnique({ where: { slug } });
  },

  async findById(id: string) {
    return prisma.category.findUnique({ where: { id } });
  },

  async slugExists(slug: string) {
    const count = await prisma.category.count({ where: { slug } });
    return count > 0;
  },

  async create(data: { name: string; slug: string; imageUrl?: string }) {
    return prisma.category.create({ data });
  },

  async update(id: string, data: { name?: string; slug?: string; imageUrl?: string }) {
    return prisma.category.update({ where: { id }, data });
  },
};