import { Router } from 'express';
import { categoryController } from '../../controllers/category.controller';
import { validate } from '../../middleware/validate';
import { createCategorySchema, updateCategorySchema } from '../../validators/category.validators';

const router = Router();

router.post('/', validate(createCategorySchema), categoryController.create);
router.put('/:id', validate(updateCategorySchema), categoryController.update);

export default router;
