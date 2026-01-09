import { MercadoPagoConfig, Preference } from 'mercadopago';
import { getConnection, sql } from '../config/db.js';
import * as crypto from 'node:crypto';

const client = new MercadoPagoConfig({ 
    accessToken: process.env.MP_ACCESS_TOKEN 
});

// 1. OBTENER HISTORIAL (El que causaba el error)
export const getPagos = async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request().query(`
            SELECT p.id_pago, p.fecha, p.metodo, p.token_salida, ped.total 
            FROM pagos p
            JOIN pedidos ped ON p.id_pedido = ped.id_pedido
            ORDER BY p.fecha DESC
        `);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. CREAR PREFERENCIA MERCADO PAGO
// 2. CREAR PREFERENCIA MERCADO PAGO
export const crearPreferenciaMP = async (req, res) => {
    try {
        const { items, id_pedido } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ error: "No hay productos en el pedido" });
        }

        const preference = new Preference(client);
        
        const response = await preference.create({
            body: {
                items: items.map(i => {
                    const valorUnitario = parseFloat(i.precio || (i.subtotal / i.cantidad) || 0);
                    console.log(`✅ PROCESANDO: ${i.nombre} | UNITARIO: ${valorUnitario} | CANTIDAD: ${i.cantidad}`);

                    return {
                        title: String(i.nombre || "Bebida BarTech"),
                        unit_price: valorUnitario, 
                        quantity: parseInt(i.cantidad || 1),
                        currency_id: 'MXN'
                    };
                }),
                external_reference: String(id_pedido),
                back_urls: {
                    // Quitamos el auto_return para evitar problemas de validación local
                    success: "http://127.0.0.1:5500/frontend/staff/staff.html",
                    failure: "http://127.0.0.1:5500/frontend/staff/staff.html",
                    pending: "http://127.0.0.1:5500/frontend/staff/staff.html"
                }
                // Eliminamos la línea de auto_return que causaba el error
            }
        });

        console.log("🚀 LINK GENERADO EXITOSAMENTE:", response.init_point);
        res.json({ id: response.id, init_point: response.init_point });

    } catch (e) {
        console.error("❌ ERROR CRÍTICO MP:", e);
        res.status(400).json({ error: e.message });
    }
};


// 3. VALIDAR TOKEN PARA SALIDA
export const validarToken = async (req, res) => {
    const { token } = req.params;
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('token', sql.NVarChar, token)
            .query("SELECT id_pago, id_pedido, fecha FROM pagos WHERE token_salida = @token");

        if (result.recordset.length > 0) {
            res.json({ valido: true, info: result.recordset[0] });
        } else {
            res.status(401).json({ valido: false, mensaje: "Código inválido" });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};