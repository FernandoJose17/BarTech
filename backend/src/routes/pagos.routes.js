import { Router } from 'express';
import { getPagos, createPago } from '../controllers/pagos.controller.js';

const router = Router();

// Listar todos los pagos
router.get('/', getPagos);

// Crear un nuevo pago
router.post('/', createPago);

export default router;
