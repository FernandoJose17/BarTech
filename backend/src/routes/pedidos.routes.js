import { Router } from 'express';
import { 
    getPedidos, 
    createPedido, 
    getPedidoById, 
    cerrarCuentaMesa, 
    getBebidasConFiltro 
} from '../controllers/pedidos.controller.js';

const router = Router();

router.get('/', getPedidos);
router.get('/bebidas', getBebidasConFiltro);
router.get('/:id', getPedidoById);
router.post('/crear', createPedido);
router.post('/cerrar-cuenta', cerrarCuentaMesa);

export default router;