import { prisma } from '../lib/prisma';

export const userRepository = {
  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, passwordHash: true, role: true, refreshToken: true, name: true, phone: true },
    });
  },

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, role: true, phone: true, createdAt: true },
    });
  },

  async create(data: { name: string; email: string; passwordHash: string; phone?: string }) {
    return prisma.user.create({ data });
  },

  async updateRefreshToken(id: string, tokenHash: string | null) {
    return prisma.user.update({ where: { id }, data: { refreshToken: tokenHash } });
  },

  async update(id: string, data: { name?: string; phone?: string }) {
    return prisma.user.update({ where: { id }, data });
  },
};