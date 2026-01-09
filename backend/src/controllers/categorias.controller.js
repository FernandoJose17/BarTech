  import { getConnection, sql } from '../config/db.js';

  export const getCategorias = async (req, res) => {
    try {
      const pool = await getConnection();
      const result = await pool.request().query('SELECT * FROM categorias');
      res.json(result.recordset);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  export const createCategoria = async (req, res) => {
    const { nombre } = req.body;
    try {
      const pool = await getConnection();
      await pool.request()
        .input('nombre', sql.NVarChar, nombre)
        .query('INSERT INTO categorias (nombre) VALUES (@nombre)');
      res.status(201).json({ mensaje: 'Categoría creada' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };
