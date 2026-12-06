import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import authRoutes from './auth.routes';
import productRoutes from './product.routes';
import categoryRoutes from './category.routes';
import orderRoutes from './order.routes';
import addressRoutes from './address.routes';
import webhookRoutes from './webhook.routes';
import adminProductRoutes from './admin/product.routes';
import adminOrderRoutes from './admin/order.routes';
import adminCategoryRoutes from './admin/category.routes';

const router = Router();

// Public
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);

// Authenticated
router.use('/orders', authenticate, orderRoutes);
router.use('/addresses', authenticate, addressRoutes);

// Admin
router.use('/admin/products', authenticate, requireRole('ADMIN'), adminProductRoutes);
router.use('/admin/orders', authenticate, requireRole('ADMIN'), adminOrderRoutes);
router.use('/admin/categories', authenticate, requireRole('ADMIN'), adminCategoryRoutes);

// Webhooks (sem auth: validados pela assinatura do Mercado Pago)
router.use('/webhooks', webhookRoutes);

export default router;
