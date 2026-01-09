import { Router } from 'express';
import { getDetallePedidos, createDetallePedido } from '../controllers/detalle_pedido.controller.js';

const router = Router();
router.get('/', getDetallePedidos);
router.post('/', createDetallePedido);

export default router;
    