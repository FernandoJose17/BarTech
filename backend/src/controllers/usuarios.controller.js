import { getConnection, sql } from '../config/db.js';

export const getUsuarios = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT id_usuario, nombre, usuario, rol FROM usuarios');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createUsuario = async (req, res) => {
  const { nombre, usuario, password, rol } = req.body;

  try {
    const pool = await getConnection();
    await pool.request()
      .input('nombre', sql.NVarChar, nombre)
      .input('usuario', sql.NVarChar, usuario)
      .input('password', sql.NVarChar, password)
      .input('rol', sql.NVarChar, rol)
      .query(`
        INSERT INTO usuarios (nombre, usuario, password, rol)
        VALUES (@nombre, @usuario, @password, @rol)
      `);

    res.status(201).json({ mensaje: 'Usuario creado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
