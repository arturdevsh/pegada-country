import { Request, Response } from 'express';
import { orderService } from '../services/order.service';
import { isValidMpSignature } from '../utils/mpSignature';
import { config } from '../config/env';

export const webhookController = {
  mercadopago: (req: Request, res: Response) => {
    // data.id vem na query (?data.id=123&type=payment); o corpo também traz data.id
    const dataId =
      (req.query['data.id'] as string | undefined) ?? req.body?.data?.id?.toString();

    // 1. Valida a assinatura ANTES de responder: quem não é o Mercado Pago recebe 401
    const valid = isValidMpSignature({
      signatureHeader: req.headers['x-signature'] as string | undefined,
      requestId: req.headers['x-request-id'] as string | undefined,
      dataId,
      secret: config.MP_WEBHOOK_SECRET,
    });
    if (!valid) {
      res.status(401).send('Assinatura inválida');
      return;
    }

    // 2. Responde rápido: se demorar, o Mercado Pago considera falha e reenvia
    res.status(200).send('OK');

    // 3. Processa em segundo plano. Se falhar, só fica no log (o MP não reenvia
    //    porque já recebeu 200). Melhoria futura: fila com retry.
    orderService.handleWebhook(req.body?.type, dataId).catch((err) => {
      console.error('[Webhook] Erro ao processar:', err);
    });
  },
};
