import { Request, Response } from 'express';
import { orderService } from '../services/order.service';
import { catchAsync } from '../utils/catchAsync';

export const orderController = {
  create: catchAsync(async (req: Request, res: Response) => {
    const user = req.user!;
    const { prisma } = await import('../lib/prisma');
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { name: true, email: true },
    });
    const order = await orderService.createOrder(user.id, req.body, dbUser!.email, dbUser!.name);
    res.status(201).json(order);
  }),

  getMyOrders: catchAsync(async (req: Request, res: Response) => {
    const result = await orderService.getUserOrders(req.user!.id, req.query as never);
    res.json(result);
  }),

  getById: catchAsync(async (req: Request, res: Response) => {
    const order = await orderService.getOrderById(req.params.id, req.user!.id, req.user!.role);
    res.json(order);
  }),
};