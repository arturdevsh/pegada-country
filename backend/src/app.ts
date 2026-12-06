import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/env';
import { generalRateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import { generateToken, doubleCsrfProtection } from './middleware/csrf';
import webhookRoutes from './routes/webhook.routes';
import router from './routes/index';

const app = express();

// Security headers
app.use(helmet());

// CORS — allow only the configured frontend origin
app.use(
  cors({
    origin: config.FRONTEND_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  }),
);

// General rate limiting
app.use(generalRateLimiter);

// Cookie parser (needed for refresh token and CSRF cookies)
app.use(cookieParser());

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// CSRF token endpoint (public)
app.get('/api/csrf-token', (req, res) => {
  // csrf-csrf v3: a assinatura é generateToken(req, res). Antes estava invertido.
  const token = generateToken(req, res);
  res.json({ csrfToken: token });
});

// Webhooks ficam FORA da proteção CSRF: quem chama é o servidor do Mercado Pago,
// que não tem o cookie/token. A segurança deles vem da assinatura (utils/mpSignature.ts).
app.use('/api/webhooks', webhookRoutes);

// Demais rotas da API: exige o header X-CSRF-Token (que o front já envia) em
// POST/PUT/PATCH/DELETE. GET, HEAD e OPTIONS são liberados pelo csrf-csrf.
app.use('/api', doubleCsrfProtection, router);

// 404
app.use((_req, res) => {
  res.status(404).json({ status: 'error', message: 'Rota não encontrada.' });
});

// Global error handler (must be last)
app.use(errorHandler);

export default app;
