import { Request, Response } from 'express';
import multer from 'multer';
import { productService } from '../services/product.service';
import { catchAsync } from '../utils/catchAsync';

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de arquivo não permitido'));
    }
  },
});

export const adminProductController = {
  create: catchAsync(async (req: Request, res: Response) => {
    const product = await productService.create(req.body);
    res.status(201).json(product);
  }),

  update: catchAsync(async (req: Request, res: Response) => {
    const product = await productService.update(req.params.id, req.body);
    res.json(product);
  }),

  delete: catchAsync(async (req: Request, res: Response) => {
    await productService.delete(req.params.id);
    res.status(204).send();
  }),

  uploadImages: catchAsync(async (req: Request, res: Response) => {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      res.status(422).json({ message: 'Nenhuma imagem enviada' });
      return;
    }
    const images = await Promise.all(
      req.files.map((file) => productService.addImage(req.params.id, file)),
    );
    res.status(201).json(images);
  }),

  deleteImage: catchAsync(async (req: Request, res: Response) => {
    await productService.deleteImage(req.params.imageId);
    res.status(204).send();
  }),
};