import { Request, Response } from 'express';
import { categoryService } from '../services/category.service';
import { catchAsync } from '../utils/catchAsync';

export const categoryController = {
  getAll: catchAsync(async (_req: Request, res: Response) => {
    const categories = await categoryService.getAll();
    res.json(categories);
  }),

  create: catchAsync(async (req: Request, res: Response) => {
    const category = await categoryService.create(req.body);
    res.status(201).json(category);
  }),

  update: catchAsync(async (req: Request, res: Response) => {
    const category = await categoryService.update(req.params.id, req.body);
    res.json(category);
  }),
};