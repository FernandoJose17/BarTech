import { getConnection, sql } from '../config/db.js';

export const getBebidas = async (req, res) => {
    // Captura el id_categoria desde la URL, si no existe usa 0
    const id_categoria = parseInt(req.query.id_categoria) || 0; 
    
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('id_cat', sql.Int, id_categoria)
            .query(`
                SELECT b.id_bebida, b.nombre, b.precio, b.stock, b.id_categoria, c.nombre AS categoria
                FROM bebidas b
                JOIN categorias c ON b.id_categoria = c.id_categoria
                WHERE (@id_cat = 0 OR b.id_categoria = @id_cat)
            `); // Si id_cat es 0, la condición de la izquierda es verdadera y trae todo
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET bebida por ID
export const getBebidaById = async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await getConnection();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query('SELECT * FROM bebidas WHERE id_bebida = @id');

    if (result.recordset.length === 0) return res.status(404).json({ mensaje: 'Bebida no encontrada' });
    res.json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST crear bebida
export const createBebida = async (req, res) => {
  const { nombre, precio, id_categoria, stock } = req.body;
  if (!nombre || !precio || !id_categoria || stock == null) 
    return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' });
  if (precio <= 0) return res.status(400).json({ mensaje: 'El precio debe ser mayor a 0' });
  if (stock < 0) return res.status(400).json({ mensaje: 'El stock no puede ser negativo' });

  try {
    const pool = await getConnection();
    await pool.request()
      .input('nombre', sql.NVarChar, nombre)
      .input('precio', sql.Decimal(10, 2), precio)
      .input('id_categoria', sql.Int, id_categoria)
      .input('stock', sql.Int, stock)
      .query(`INSERT INTO bebidas (nombre, precio, id_categoria, stock) VALUES (@nombre, @precio, @id_categoria, @stock)`);
    res.status(201).json({ mensaje: 'Bebida creada correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PUT actualizar bebida
export const updateBebida = async (req, res) => {
  const { id } = req.params;
  const { nombre, precio, id_categoria } = req.body;
  if (!nombre || !precio || !id_categoria) return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' });
  if (precio <= 0) return res.status(400).json({ mensaje: 'El precio debe ser mayor a 0' });

  try {
    const pool = await getConnection();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .input('nombre', sql.NVarChar, nombre)
      .input('precio', sql.Decimal(10, 2), precio)
      .input('id_categoria', sql.Int, id_categoria)
      .query(`UPDATE bebidas SET nombre=@nombre, precio=@precio, id_categoria=@id_categoria WHERE id_bebida=@id`);
    
    if (result.rowsAffected[0] === 0) return res.status(404).json({ mensaje: 'Bebida no encontrada' });
    res.json({ mensaje: 'Bebida actualizada correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PUT actualizar stock
export const updateStock = async (req, res) => {
  const { id } = req.params;
  const { stock } = req.body;
  if (stock < 0) return res.status(400).json({ mensaje: 'El stock no puede ser negativo' });

  try {
    const pool = await getConnection();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .input('stock', sql.Int, stock)
      .query(`UPDATE bebidas SET stock=@stock WHERE id_bebida=@id`);

    if (result.rowsAffected[0] === 0) return res.status(404).json({ mensaje: 'Bebida no encontrada' });
    res.json({ mensaje: 'Stock actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE bebida
export const deleteBebida = async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await getConnection();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`DELETE FROM bebidas WHERE id_bebida=@id`);

    if (result.rowsAffected[0] === 0) return res.status(404).json({ mensaje: 'Bebida no encontrada' });
    res.json({ mensaje: 'Bebida eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
