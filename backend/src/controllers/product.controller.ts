import { Request, Response } from 'express';
import { productService } from '../services/product.service';
import { catchAsync } from '../utils/catchAsync';

export const productController = {
  getProducts: catchAsync(async (req: Request, res: Response) => {
    const result = await productService.getProducts(req.query as never);
    res.json(result);
  }),

  getBySlug: catchAsync(async (req: Request, res: Response) => {
    const product = await productService.getBySlug(req.params.slug);
    res.json(product);
  }),
};