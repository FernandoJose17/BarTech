import { getConnection, sql } from '../config/db.js';

export const getClientes = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT * FROM clientes');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createCliente = async (req, res) => {
  const { nombre, telefono } = req.body;

  try {
    const pool = await getConnection();
    await pool.request()
      .input('nombre', sql.NVarChar, nombre)
      .input('telefono', sql.NVarChar, telefono)
      .query(`
        INSERT INTO clientes (nombre, telefono)
        VALUES (@nombre, @telefono)
      `);

    res.status(201).json({
      mensaje: 'Cliente registrado correctamente'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
