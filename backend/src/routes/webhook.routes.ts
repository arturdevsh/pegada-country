import { Router } from 'express';
import express from 'express';
import { webhookController } from '../controllers/webhook.controller';

const router = Router();

// express.raw() MUST be used here — we need the raw buffer to validate HMAC
router.post(
  '/mercadopago',
  express.raw({ type: 'application/json' }),
  webhookController.mercadopago,
);

export default router;