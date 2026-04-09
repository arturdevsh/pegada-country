import { Router } from 'express';
import { productController } from '../controllers/product.controller';
import { validate } from '../middleware/validate';
import { productQuerySchema } from '../validators/product.validators';

const router = Router();

router.get('/', validate(productQuerySchema, 'query'), productController.getProducts);
router.get('/:slug', productController.getBySlug);

export default router;