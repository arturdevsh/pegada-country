import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    next({ statusCode: 401, message: 'Token de autenticação não fornecido', isOperational: true });
    return;
  }
  const token = authHeader.slice(7);
  const payload = verifyAccessToken(token);
  req.user = payload;
  next();
}
