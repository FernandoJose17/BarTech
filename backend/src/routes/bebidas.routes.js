import { Router } from 'express';
import { getBebidas, getBebidaById, createBebida, updateBebida, deleteBebida, updateStock } from '../controllers/bebidas.controller.js';

const router = Router();
router.get('/', getBebidas);
router.get('/:id', getBebidaById);
router.post('/', createBebida);
router.put('/:id', updateBebida);
router.put('/stock/:id', updateStock);
router.delete('/:id', deleteBebida);

export default router;
