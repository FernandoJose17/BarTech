import { getConnection, sql } from '../config/db.js';

export const createPedido = async (req, res) => {
  const { id_cliente, id_mesa } = req.body;

  try {
    const pool = await getConnection();

    // Crear pedido
    const result = await pool.request()
      .input('id_cliente', sql.Int, id_cliente)
      .input('id_mesa', sql.Int, id_mesa)
      .query(`
        INSERT INTO pedidos (id_cliente, id_mesa, estado, total)
        OUTPUT INSERTED.id_pedido
        VALUES (@id_cliente, @id_mesa, 'ABIERTO', 0)
      `);

    // Cambiar mesa a ocupada
    await pool.request()
      .input('id_mesa', sql.Int, id_mesa)
      .query(`UPDATE mesas SET estado='ocupada' WHERE id_mesa=@id_mesa`);

    res.status(201).json({
      mensaje: 'Pedido creado',
      id_pedido: result.recordset[0].id_pedido
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getPedidos = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query(`
      SELECT p.*, m.numero AS mesa
      FROM pedidos p
      JOIN mesas m ON p.id_mesa = m.id_mesa
    `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
