import { mpPayment } from '../config/mercadopago';
import { config } from '../config/env';
import { AppError } from '../utils/AppError';

interface OrderForPayment {
  id: string;
  total: number; // as number
  user: { email: string; name: string };
  items: Array<{ product: { name: string }; quantity: number; unitPrice: number }>;
}

interface CardPaymentData {
  cardToken: string;
  installments: number;
  paymentMethodId: string;
  issuerId?: string;
  holderEmail: string;
  holderName: string;
}

export const paymentService = {
  async createPixPayment(order: OrderForPayment) {
    try {
      const result = await mpPayment.create({
        body: {
          transaction_amount: order.total,
          payment_method_id: 'pix',
          payer: { email: order.user.email },
          external_reference: order.id,
          notification_url: config.MP_NOTIFICATION_URL,
          description: `Pedido Pegada Country #${order.id}`,
        },
      });

      return {
        mpPaymentId: String(result.id),
        status: result.status,
        pixQrCode: result.point_of_interaction?.transaction_data?.qr_code,
        pixQrCodeBase64: result.point_of_interaction?.transaction_data?.qr_code_base64,
      };
    } catch (err) {
      console.error('[PaymentService] PIX error:', err);
      throw new AppError(502, 'Falha ao iniciar pagamento PIX');
    }
  },

  async createCardPayment(order: OrderForPayment, cardData: CardPaymentData) {
    try {
      const result = await mpPayment.create({
        body: {
          transaction_amount: order.total,
          token: cardData.cardToken,
          installments: cardData.installments,
          payment_method_id: cardData.paymentMethodId,
          // A API do Mercado Pago espera issuer_id numérico
          issuer_id: cardData.issuerId ? Number(cardData.issuerId) : undefined,
          payer: { email: cardData.holderEmail },
          external_reference: order.id,
          notification_url: config.MP_NOTIFICATION_URL,
          description: `Pedido Pegada Country #${order.id}`,
        },
      });

      return {
        mpPaymentId: String(result.id),
        status: result.status,
        statusDetail: result.status_detail,
      };
    } catch (err) {
      console.error('[PaymentService] Card error:', err);
      throw new AppError(502, 'Falha ao processar pagamento com cartão');
    }
  },

  async getPayment(mpPaymentId: string) {
    try {
      return await mpPayment.get({ id: mpPaymentId });
    } catch (err) {
      console.error('[PaymentService] Get payment error:', err);
      throw new AppError(502, 'Falha ao consultar pagamento');
    }
  },
};