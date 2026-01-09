// src/app.js
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';

// Rutas
import bebidasRoutes from './routes/bebidas.routes.js';
import categoriasRoutes from './routes/categorias.routes.js';
import clientesRoutes from './routes/clientes.routes.js';
import mesasRoutes from './routes/mesas.routes.js';
import pedidosRoutes from './routes/pedidos.routes.js';
import detallePedidoRoutes from './routes/detalle_pedido.routes.js';
import pagosRoutes from './routes/pagos.routes.js';
import qrSalidasRoutes from './routes/qr_salidas.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';

const app = express();

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Rutas
app.use('/api/bebidas', bebidasRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/mesas', mesasRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/detalle-pedido', detallePedidoRoutes);
app.use('/api/pagos', pagosRoutes);
app.use('/api/qr', qrSalidasRoutes);
app.use('/api/usuarios', usuariosRoutes);

// Ruta principal
app.get('/', (req, res) => {
  res.send('Bienvenido al backend de BarTech 🚀');
});

export default app;
