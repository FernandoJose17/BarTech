import { getConnection, sql } from '../config/db.js';

// Listar todos los pagos
export const getPagos = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT * FROM pagos');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear un pago
export const createPago = async (req, res) => {
  const { id_pedido, metodo, estado } = req.body;

  try {
    const pool = await getConnection();
    await pool.request()
      .input('id_pedido', sql.Int, id_pedido)
      .input('metodo', sql.NVarChar, metodo)
      .input('estado', sql.NVarChar, estado)
      .query(`
        INSERT INTO pagos (id_pedido, metodo, estado)
        VALUES (@id_pedido, @metodo, @estado)
      `);
    res.status(201).json({ mensaje: 'Pago registrado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
