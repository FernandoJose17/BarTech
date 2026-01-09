import { getConnection, sql } from '../config/db.js';
import * as crypto from 'node:crypto';

// 1. OBTENER TODOS LOS PEDIDOS (Para el Dashboard del Staff)
// 1. OBTENER TODOS LOS PEDIDOS (Para el Dashboard del Staff)
export const getPedidos = async (req, res) => {
    const { id_cliente } = req.query;
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('id_c', sql.Int, id_cliente)
            .query(`
                SELECT 
                    p.*, 
                    c.nombre AS nombre_cliente,
                    m.numero AS numero_mesa,
                    (SELECT dp.cantidad, dp.subtotal, b.nombre, b.precio -- <-- AGREGAR b.precio AQUÍ
                     FROM detalle_pedido dp 
                     JOIN bebidas b ON dp.id_bebida = b.id_bebida 
                     WHERE dp.id_pedido = p.id_pedido 
                     FOR JSON PATH) AS items_raw
                FROM pedidos p
                JOIN clientes c ON p.id_cliente = c.id_cliente
                JOIN mesas m ON p.id_mesa = m.id_mesa
                WHERE (@id_c IS NULL OR p.id_cliente = @id_c) 
                AND p.estado != 'pagado'
                ORDER BY p.fecha DESC
            `);

        const data = result.recordset.map(p => ({
            ...p,
            items: p.items_raw ? JSON.parse(p.items_raw) : []
        }));
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
// 2. CREAR PEDIDO Y RESTAR STOCK (Desde la App del Cliente)
// pedidos.controller.js
export const createPedido = async (req, res) => {
    const { id_cliente, id_mesa, items } = req.body;
    let pool;
    let transaction;

    try {
        pool = await getConnection();
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        // Calculamos el total
        const totalPedido = items.reduce((acc, i) => acc + (i.precio * i.cantidad), 0);

        // 1. Insertar el pedido y ACTUALIZAR LA MESA
        const resultPedido = await new sql.Request(transaction)
            .input('id_clie', sql.Int, id_cliente)
            .input('id_mesa', sql.Int, id_mesa)
            .input('total', sql.Decimal(10, 2), totalPedido)
            .query(`
                INSERT INTO pedidos (id_cliente, id_mesa, total, estado, fecha) 
                OUTPUT INSERTED.id_pedido 
                VALUES (@id_clie, @id_mesa, @total, 'pendiente', GETDATE());
                
                UPDATE mesas SET estado = 'ocupada' WHERE id_mesa = @id_mesa;
            `);

        const id_pedido = resultPedido.recordset[0].id_pedido;

        // 2. Insertar detalles y restar stock
        for (let item of items) {
            await new sql.Request(transaction)
                .input('id_p', sql.Int, id_pedido)
                .input('id_b', sql.Int, item.id_bebida)
                .input('cant', sql.Int, item.cantidad)
                .input('sub', sql.Decimal(10, 2), (item.precio * item.cantidad))
                .query(`
                    INSERT INTO detalle_pedido (id_pedido, id_bebida, cantidad, subtotal) 
                    VALUES (@id_p, @id_b, @cant, @sub);
                    
                    UPDATE bebidas SET stock = stock - @cant WHERE id_bebida = @id_b;
                `);
        }

        await transaction.commit();
        res.status(201).json({ success: true, id_pedido });
    } catch (error) {
        if (transaction) await transaction.rollback();
        console.error("ERROR REAL EN EL SERVIDOR:", error.message); // Mira esto en tu terminal
        res.status(500).json({ error: error.message });
    }
};

// 3. OBTENER UN PEDIDO POR ID (Para la Validación de Salida)
export const getPedidoById = async (req, res) => {
    const { id } = req.params;
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query(`
                SELECT p.*, 
                (SELECT dp.cantidad, dp.subtotal, b.nombre, b.precio
                 FROM detalle_pedido dp 
                 JOIN bebidas b ON dp.id_bebida = b.id_bebida 
                 WHERE dp.id_pedido = p.id_pedido 
                 FOR JSON PATH) AS items_raw
                FROM pedidos p WHERE p.id_pedido = @id
            `);

        if (result.recordset.length === 0) return res.status(404).json({ error: "No encontrado" });

        const pedido = result.recordset[0];
        pedido.items = pedido.items_raw ? JSON.parse(pedido.items_raw) : [];
        res.json(pedido);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. CERRAR CUENTA (Pago, Liberar Mesa y Generar Token de Salida)
export const cerrarCuentaMesa = async (req, res) => {
    const { id_mesa, metodo_pago } = req.body; 
    try {
        const pool = await getConnection();
        const pedidoResult = await pool.request()
            .input('mesa', sql.Int, id_mesa)
            .query("SELECT id_pedido FROM pedidos WHERE id_mesa = @mesa AND estado = 'pendiente'");

        if (pedidoResult.recordset.length === 0) return res.status(404).json({ error: "No hay pedidos pendientes en esta mesa" });

        const id_pedido = pedidoResult.recordset[0].id_pedido;
        
        // Generar Token de salida aleatorio de 6 caracteres
        const token = crypto.randomBytes(3).toString('hex').toUpperCase();

        await pool.request()
            .input('id_p', sql.Int, id_pedido)
            .input('id_m', sql.Int, id_mesa)
            .input('metodo', sql.NVarChar, metodo_pago || 'Efectivo')
            .input('token', sql.NVarChar, token)
            .query(`
                BEGIN TRANSACTION;
                    -- Marcar pedido como pagado
                    UPDATE pedidos SET estado = 'pagado' WHERE id_pedido = @id_p;
                    
                    -- Registrar el pago y el token generado
                    INSERT INTO pagos (id_pedido, metodo, estado, fecha, token_salida)
                    VALUES (@id_p, @metodo, 'completado', GETDATE(), @token);
                    
                    -- Liberar la mesa
                    UPDATE mesas SET estado = 'libre' WHERE id_mesa = @id_m;
                COMMIT TRANSACTION;
            `);

        res.json({ success: true, token, mensaje: "Cuenta cerrada y mesa liberada" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 5. OBTENER BEBIDAS CON FILTRO DE CATEGORÍA
export const getBebidasConFiltro = async (req, res) => {
    const { id_categoria } = req.query;
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('id_cat', sql.Int, id_categoria)
            .query(`
                SELECT b.*, c.nombre as nombre_categoria 
                FROM bebidas b
                JOIN categorias c ON b.id_categoria = c.id_categoria
                WHERE (@id_cat IS NULL OR @id_cat = 0 OR b.id_categoria = @id_cat)
            `);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};