import { getConnection, sql } from '../config/db.js';

// Listar todos los QR
export const getQrSalidas = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT * FROM qr_salidas');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear un QR
export const createQrSalida = async (req, res) => {
  const { id_pedido, codigo_qr } = req.body;

  try {
    const pool = await getConnection();
    await pool.request()
      .input('id_pedido', sql.Int, id_pedido)
      .input('codigo_qr', sql.NVarChar, codigo_qr)
      .query(`
        INSERT INTO qr_salidas (id_pedido, codigo_qr)
        VALUES (@id_pedido, @codigo_qr)
      `);
    res.status(201).json({ mensaje: 'QR de salida generado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
