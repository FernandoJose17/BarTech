import { Router } from 'express';
import { getBebidas, createBebida } from '../controllers/bebidas.controller.js';

const router = Router();
router.get('/', getBebidas);
router.post('/', createBebida);
export default router;
