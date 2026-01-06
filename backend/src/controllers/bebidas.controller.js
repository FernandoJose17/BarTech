import { getConnection, sql } from '../config/db.js';

export const getBebidas = async (req, res) => {
  const pool = await getConnection();
  const result = await pool.request().query(`
    SELECT b.id_bebida, b.nombre, b.precio, c.nombre AS categoria
    FROM bebidas b
    JOIN categorias c ON b.id_categoria = c.id_categoria
  `);
  res.json(result.recordset);
};

export const createBebida = async (req, res) => {
  const { nombre, precio, id_categoria } = req.body;
  const pool = await getConnection();
  await pool.request()
    .input('nombre', sql.NVarChar, nombre)
    .input('precio', sql.Decimal(10,2), precio)
    .input('id_categoria', sql.Int, id_categoria)
    .query(`
      INSERT INTO bebidas (nombre, precio, id_categoria)
      VALUES (@nombre, @precio, @id_categoria)
    `);
  res.status(201).json({ mensaje: 'Bebida creada' });
};
