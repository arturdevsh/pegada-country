import crypto from 'crypto';

/**
 * Valida a assinatura (x-signature) de um webhook do Mercado Pago.
 *
 * O Mercado Pago NÃO assina o corpo da requisição. Ele assina um "manifest":
 *   id:{data.id da query};request-id:{header x-request-id};ts:{ts do x-signature};
 * e envia o resultado no header:  x-signature: ts=1704908010,v1=<hmac em hex>
 *
 * Docs: https://www.mercadopago.com.br/developers/pt/docs/checkout-api-v2/notifications
 */
export function isValidMpSignature(params: {
  signatureHeader: string | undefined;
  requestId: string | undefined;
  dataId: string | undefined;
  secret: string;
}): boolean {
  const { signatureHeader, requestId, dataId, secret } = params;
  if (!signatureHeader) return false;

  // "ts=...,v1=..." -> { ts: '...', v1: '...' }
  const parts = Object.fromEntries(
    signatureHeader.split(',').map((part) => {
      const [key, ...rest] = part.trim().split('=');
      return [key, rest.join('=')];
    }),
  );
  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1) return false;

  // Segmentos ausentes são removidos do manifest, como manda a documentação
  let manifest = '';
  if (dataId) manifest += `id:${dataId.toLowerCase()};`;
  if (requestId) manifest += `request-id:${requestId};`;
  manifest += `ts:${ts};`;

  const expected = crypto.createHmac('sha256', secret).update(manifest).digest('hex');

  // timingSafeEqual evita que o tempo de comparação "vaze" quantos caracteres bateram
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(v1, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
