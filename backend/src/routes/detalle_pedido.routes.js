import { Router } from 'express';
import { getDetallePedidos, createDetallePedido } from '../controllers/detalle_pedido.controller.js';

const router = Router();

router.get('/', getDetallePedidos);       // Listar todos
router.post('/', createDetallePedido);    // Crear nuevo detalle de pedido

export default router; // ✅ Muy importante
