import { Request, Response } from 'express';
import { orderService } from '../services/order.service';
import { catchAsync } from '../utils/catchAsync';

export const webhookController = {
  mercadopago: catchAsync(async (req: Request, res: Response) => {
    const signature = req.headers['x-signature'] as string ?? '';
    // Respond 200 immediately — MP requires fast response
    res.status(200).send('OK');
    // Process async (fire and forget with error logging)
    orderService.handleWebhook(req.body as Buffer, signature).catch((err) => {
      console.error('[Webhook] Processing error:', err);
    });
  }),
};