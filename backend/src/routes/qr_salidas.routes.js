    import { Router } from 'express';
    import { getQrSalidas, createQrSalida } from '../controllers/qr_salidas.controller.js';

    const router = Router();

    // Listar todos los QR
    router.get('/', getQrSalidas);

    // Crear un nuevo QR
    router.post('/', createQrSalida);

    export default router;
