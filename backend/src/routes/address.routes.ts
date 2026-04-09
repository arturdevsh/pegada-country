import { Router } from 'express';
import { addressRepository } from '../repositories/address.repository';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';

const router = Router();

// All routes are behind authenticate (applied in index.ts)
router.get(
  '/',
  catchAsync(async (req, res) => {
    const addresses = await addressRepository.findByUser(req.user!.id);
    res.json(addresses);
  }),
);

router.post(
  '/',
  catchAsync(async (req, res) => {
    const address = await addressRepository.create({ ...req.body, userId: req.user!.id });
    res.status(201).json(address);
  }),
);

router.put(
  '/:id',
  catchAsync(async (req, res) => {
    const address = await addressRepository.findById(req.params.id, req.user!.id);
    if (!address) throw new AppError(404, 'Endereço não encontrado');
    const updated = await addressRepository.update(req.params.id, req.user!.id, req.body);
    res.json(updated);
  }),
);

router.delete(
  '/:id',
  catchAsync(async (req, res) => {
    const address = await addressRepository.findById(req.params.id, req.user!.id);
    if (!address) throw new AppError(404, 'Endereço não encontrado');
    await addressRepository.delete(req.params.id);
    res.status(204).send();
  }),
);

export default router;
