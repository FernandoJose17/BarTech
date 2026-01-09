import { Router } from 'express';
import { getPagos, validarToken, crearPreferenciaMP } from '../controllers/pagos.controller.js';

const router = Router();

router.get('/', getPagos);
router.get('/validar/:token', validarToken);
router.post('/crear-preferencia', crearPreferenciaMP); // Agregamos esta

export default router;