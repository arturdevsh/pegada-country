import bcrypt from 'bcrypt';
import { userRepository } from '../repositories/user.repository';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';
import { RegisterInput, LoginInput } from '../validators/auth.validators';

const SALT_ROUNDS = 12;

async function issueTokens(userId: string, email: string, role: string) {
  const accessToken = generateAccessToken({ id: userId, email, role: role as never });
  const refreshToken = generateRefreshToken(userId);
  const refreshHash = await bcrypt.hash(refreshToken, SALT_ROUNDS);
  await userRepository.updateRefreshToken(userId, refreshHash);
  return { accessToken, refreshToken };
}

export const authService = {
  async register(data: RegisterInput) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) throw new AppError(409, 'Email já cadastrado');

    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
    const user = await userRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
      phone: data.phone,
    });

    const tokens = await issueTokens(user.id, user.email, user.role);
    return { user: { id: user.id, name: user.name, email: user.email, role: user.role }, ...tokens };
  },

  async login(data: LoginInput) {
    const user = await userRepository.findByEmail(data.email);
    if (!user) throw new AppError(401, 'Email ou senha inválidos');

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) throw new AppError(401, 'Email ou senha inválidos');

    const tokens = await issueTokens(user.id, user.email, user.role);
    return { user: { id: user.id, name: user.name, email: user.email, role: user.role }, ...tokens };
  },

  async refresh(cookieToken: string) {
    // Import here to avoid circular — verifyRefreshToken throws on invalid
    const { verifyRefreshToken } = await import('../utils/jwt');
    const payload = verifyRefreshToken(cookieToken);

    const user = await userRepository.findByEmail(''); // we need findById
    // Use findById via the raw prisma client
    const { prisma } = await import('../lib/prisma');
    const dbUser = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, email: true, role: true, refreshToken: true, name: true },
    });

    if (!dbUser?.refreshToken) throw new AppError(401, 'Sessão expirada. Faça login novamente.');

    const valid = await bcrypt.compare(cookieToken, dbUser.refreshToken);
    if (!valid) throw new AppError(401, 'Token inválido');

    const tokens = await issueTokens(dbUser.id, dbUser.email, dbUser.role);
    return { user: { id: dbUser.id, name: dbUser.name, email: dbUser.email, role: dbUser.role }, ...tokens };
  },

  async logout(userId: string) {
    await userRepository.updateRefreshToken(userId, null);
  },
};