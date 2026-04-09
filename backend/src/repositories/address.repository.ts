import { prisma } from '../lib/prisma';

export const addressRepository = {
  async findByUser(userId: string) {
    return prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { id: 'asc' }],
    });
  },

  async findById(id: string, userId?: string) {
    return prisma.address.findFirst({
      where: { id, ...(userId ? { userId } : {}) },
    });
  },

  async create(data: {
    userId: string;
    street: string;
    number: string;
    complement?: string;
    district: string;
    city: string;
    state: string;
    zipCode: string;
    isDefault?: boolean;
  }) {
    if (data.isDefault) {
      await prisma.address.updateMany({ where: { userId: data.userId }, data: { isDefault: false } });
    }
    return prisma.address.create({ data });
  },

  async update(
    id: string,
    userId: string,
    data: {
      street?: string;
      number?: string;
      complement?: string;
      district?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      isDefault?: boolean;
    },
  ) {
    if (data.isDefault) {
      await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    return prisma.address.update({ where: { id }, data });
  },

  async delete(id: string) {
    return prisma.address.delete({ where: { id } });
  },
};