import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/env';
import { generalRateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import { generateToken } from './middleware/csrf';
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

// Body parsers — webhook route uses express.raw() applied at route level
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// CSRF token endpoint (public)
app.get('/api/csrf-token', (req, res) => {
  const token = generateToken(res, req);
  res.json({ csrfToken: token });
});

// All API routes
app.use('/api', router);

// 404
app.use((_req, res) => {
  res.status(404).json({ status: 'error', message: 'Rota não encontrada.' });
});

// Global error handler (must be last)
app.use(errorHandler);

export default app;
