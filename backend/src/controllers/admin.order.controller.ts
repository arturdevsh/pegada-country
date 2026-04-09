import { Request, Response } from 'express';
import { orderService } from '../services/order.service';
import { catchAsync } from '../utils/catchAsync';

export const adminOrderController = {
  getAll: catchAsync(async (req: Request, res: Response) => {
    const result = await orderService.getAdminOrders(req.query as never);
    res.json(result);
  }),

  updateStatus: catchAsync(async (req: Request, res: Response) => {
    const order = await orderService.updateStatus(req.params.id, req.body.status);
    res.json(order);
  }),
};