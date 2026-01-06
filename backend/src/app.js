import express from 'express';
import cors from 'cors';

import clientesRoutes from './routes/clientes.routes.js';
import mesasRoutes from './routes/mesas.routes.js';
import categoriasRoutes from './routes/categorias.routes.js';
import bebidasRoutes from './routes/bebidas.routes.js';
import pedidosRoutes from './routes/pedidos.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import detallePedidosRoutes from './routes/detalle_pedido.routes.js';
import pagosRoutes from './routes/pagos.routes.js';
import qrSalidasRoutes from './routes/qr_salidas.routes.js';


const app = express();

// middlewares
app.use(cors());
app.use(express.json());

// rutas
app.use('/api/clientes', clientesRoutes);
app.use('/api/mesas', mesasRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/bebidas', bebidasRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/detalle_pedido', detallePedidosRoutes)
app.use('/api/pagos', pagosRoutes);
app.use('/api/qr_salidas', qrSalidasRoutes);
// prueba
app.get('/', (req, res) => {
  res.json({ mensaje: 'API BarTech funcionando' });
});

export default app;
