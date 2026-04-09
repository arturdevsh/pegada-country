import { Router } from 'express';
import { adminOrderController } from '../../controllers/admin.order.controller';
import { validate } from '../../middleware/validate';
import { updateOrderStatusSchema } from '../../validators/order.validators';

const router = Router();

router.get('/', adminOrderController.getAll);
router.put('/:id/status', validate(updateOrderStatusSchema), adminOrderController.updateStatus);

export default router;
