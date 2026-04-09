import { Router } from 'express';
import { orderController } from '../controllers/order.controller';
import { validate } from '../middleware/validate';
import { createOrderSchema } from '../validators/order.validators';

const router = Router();

// All routes here are already behind authenticate (applied in index.ts)
router.post('/', validate(createOrderSchema), orderController.create);
router.get('/my', orderController.getMyOrders);
router.get('/:id', orderController.getById);

export default router;