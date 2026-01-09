import { getConnection, sql } from '../config/db.js';

export const getMesas = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT * FROM mesas');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createMesa = async (req, res) => {
  const { numero } = req.body;
  try {
    const pool = await getConnection();
    await pool.request()
      .input('numero', sql.Int, numero)
      .query('INSERT INTO mesas (numero) VALUES (@numero)');
    res.status(201).json({ mensaje: 'Mesa creada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// Asegúrate de que esté exportada (ya la tenías casi lista)
export const updateMesaEstado = async (req, res) => {
    const { id } = req.params; // El router dice /:id
    const { estado } = req.body; 
    try {
        const pool = await getConnection();
        await pool.request()
            .input('id', sql.Int, id)
            .input('estado', sql.VarChar, estado)
            .query("UPDATE mesas SET estado = @estado WHERE id_mesa = @id");
        
        res.json({ mensaje: "Estado de mesa actualizado correctamente" });
    } catch (error) {
        console.error("Error al actualizar mesa:", error);
        res.status(500).json({ error: error.message });
    }
};
