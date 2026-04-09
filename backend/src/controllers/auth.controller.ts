import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { catchAsync } from '../utils/catchAsync';
import { config } from '../config/env';

const REFRESH_COOKIE = 'refreshToken';
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: config.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/api/auth/refresh',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const authController = {
  register: catchAsync(async (req: Request, res: Response) => {
    const result = await authService.register(req.body);
    res.cookie(REFRESH_COOKIE, result.refreshToken, COOKIE_OPTIONS);
    res.status(201).json({ user: result.user, accessToken: result.accessToken });
  }),

  login: catchAsync(async (req: Request, res: Response) => {
    const result = await authService.login(req.body);
    res.cookie(REFRESH_COOKIE, result.refreshToken, COOKIE_OPTIONS);
    res.json({ user: result.user, accessToken: result.accessToken });
  }),

  refresh: catchAsync(async (req: Request, res: Response) => {
    const token = req.cookies[REFRESH_COOKIE];
    if (!token) {
      res.status(401).json({ message: 'Refresh token não encontrado' });
      return;
    }
    const result = await authService.refresh(token);
    res.cookie(REFRESH_COOKIE, result.refreshToken, COOKIE_OPTIONS);
    res.json({ user: result.user, accessToken: result.accessToken });
  }),

  logout: catchAsync(async (req: Request, res: Response) => {
    await authService.logout(req.user!.id);
    res.clearCookie(REFRESH_COOKIE, { path: '/api/auth/refresh' });
    res.status(204).send();
  }),
};