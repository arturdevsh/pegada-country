import { Router } from 'express';
import { adminProductController, upload } from '../../controllers/admin.product.controller';
import { validate } from '../../middleware/validate';
import { createProductSchema, updateProductSchema } from '../../validators/product.validators';

const router = Router();

// All routes here are already behind authenticate + requireRole('ADMIN')
router.post('/', validate(createProductSchema), adminProductController.create);
router.put('/:id', validate(updateProductSchema), adminProductController.update);
router.delete('/:id', adminProductController.delete);
router.post('/:id/images', upload.array('images', 10), adminProductController.uploadImages);
router.delete('/:id/images/:imageId', adminProductController.deleteImage);

export default router;