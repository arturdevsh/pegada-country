import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { AppError } from '../utils/AppError';

export function requireRole(role: Role) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, 'Não autenticado'));
    }
    if (req.user.role !== role) {
      return next(new AppError(403, 'Acesso negado: permissão insuficiente'));
    }
    next();
  };
}
