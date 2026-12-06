import { Router } from 'express';
import { webhookController } from '../controllers/webhook.controller';

const router = Router();

// O corpo já chega como JSON (express.json global em app.ts).
// A assinatura do Mercado Pago não depende do corpo bruto: ela usa a query
// (data.id) e os headers x-request-id / x-signature.
router.post('/mercadopago', webhookController.mercadopago);

export default router;
