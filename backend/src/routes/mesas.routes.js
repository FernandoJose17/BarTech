import { Router } from 'express';
import { getMesas, createMesa, updateMesaEstado } from '../controllers/mesas.controller.js';

const router = Router();

router.get('/', getMesas);
router.post('/', createMesa);
// ESTA ES LA QUE FALTA:
router.put('/:id', updateMesaEstado); 

export default router;