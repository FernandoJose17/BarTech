import { getConnection, sql } from '../config/db.js';

export const getDetallePedidos = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT * FROM detalle_pedido');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createDetallePedido = async (req, res) => {
  const { id_pedido, id_bebida, cantidad, subtotal } = req.body;
  try {
    const pool = await getConnection();
    await pool.request()
      .input('id_pedido', sql.Int, id_pedido)
      .input('id_bebida', sql.Int, id_bebida)
      .input('cantidad', sql.Int, cantidad)
      .input('subtotal', sql.Decimal(10,2), subtotal)
      .query(`INSERT INTO detalle_pedido (id_pedido, id_bebida, cantidad, subtotal)
              VALUES (@id_pedido, @id_bebida, @cantidad, @subtotal)`);
    res.status(201).json({ mensaje: 'Detalle de pedido creado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
