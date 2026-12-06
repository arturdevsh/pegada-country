import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/AppError';
import { config } from '../config/env';

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // AppError — operational, known errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  // Prisma unique constraint violation
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const field = (err.meta?.target as string[])?.join(', ') ?? 'campo';
      res.status(409).json({
        status: 'error',
        message: `Já existe um registro com este ${field}.`,
      });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({ status: 'error', message: 'Registro não encontrado.' });
      return;
    }
  }

  // Token CSRF ausente ou inválido (csrf-csrf) -> 403, não 500
  if ((err as { code?: string })?.code === 'EBADCSRFTOKEN') {
    res.status(403).json({ status: 'error', message: 'Token CSRF inválido ou ausente.' });
    return;
  }

  // Unknown / programming errors
  console.error('[ErrorHandler]', err);
  res.status(500).json({
    status: 'error',
    message: 'Erro interno do servidor.',
    ...(config.NODE_ENV === 'development'
      ? { stack: err instanceof Error ? err.stack : String(err) }
      : {}),
  });
}
