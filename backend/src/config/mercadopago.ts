import { MercadoPagoConfig, Payment } from 'mercadopago';
import { config } from './env';

export const mpClient = new MercadoPagoConfig({
  accessToken: config.MP_ACCESS_TOKEN,
  options: { timeout: 5000 },
});

export const mpPayment = new Payment(mpClient);
