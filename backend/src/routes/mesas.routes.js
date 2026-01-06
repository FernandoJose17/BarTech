import { Router } from 'express';
import { getMesas, createMesa } from '../controllers/mesas.controller.js';

const router = Router();

router.get('/', getMesas);
router.post('/', createMesa);

export default router;
