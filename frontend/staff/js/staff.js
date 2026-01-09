const API_PEDIDOS = 'http://localhost:3000/api/pedidos';
const API_PAGOS = 'http://localhost:3000/api/pagos';
const API_MESAS = 'http://localhost:3000/api/mesas';

document.addEventListener('DOMContentLoaded', () => {
    cargarPedidos();
    // Guardamos el intervalo en window para poder apagarlo luego
    window.intervaloPedidos = setInterval(cargarPedidos, 5000);
});

async function cargarPedidos() {
    try {
        const res = await fetch(API_PEDIDOS);
        const pedidos = await res.json();
        const cont = document.getElementById('pedidos-container');
        if (!cont) return;

        // Guardamos qué método tenía seleccionado el usuario en cada mesa antes de borrar
        const seleccionesPrevias = {};
        document.querySelectorAll('select[id^="metodo-"]').forEach(sel => {
            seleccionesPrevias[sel.id] = sel.value;
        });

        const mesasActivas = {};
        pedidos.forEach(p => {
            if (p.estado !== 'pagado') {
                if (!mesasActivas[p.id_mesa]) {
                    mesasActivas[p.id_mesa] = {
                        id_mesa: p.id_mesa,
                        id_pedido: p.id_pedido, // Guardamos el ID del pedido
                        nombre_cliente: p.nombre_cliente || `Mesa ${p.id_mesa}`,
                        total_cuenta: 0,
                        items: p.items || []
                    };
                }
                mesasActivas[p.id_mesa].total_cuenta += parseFloat(p.total || 0);
            }
        });

        const mesasArray = Object.values(mesasActivas);
        if (mesasArray.length === 0) {
            cont.innerHTML = '<p style="text-align:center; color:gray;">No hay pedidos pendientes.</p>';
            return;
        }

        cont.innerHTML = '';
        mesasArray.forEach(mesa => {
            const card = document.createElement('div');
            card.className = 'pedido-card';
            
            // Restauramos la selección previa si existía, si no, default efectivo
            const metodoPrevio = seleccionesPrevias[`metodo-${mesa.id_mesa}`] || 'efectivo';

            card.innerHTML = `
                <div class="mesa-header">
                    <h3>🪑 Mesa ${mesa.id_mesa}</h3>
                    <span>👤 ${mesa.nombre_cliente}</span>
                </div>
                <table class="tabla-pedidos">
                    ${mesa.items.map(i => `<tr><td>${i.nombre}</td><td>x${i.cantidad}</td></tr>`).join('')}
                </table>
                <div class="total-seccion">
                    <strong>Total: $${mesa.total_cuenta.toFixed(2)}</strong>
                </div>
                <select id="metodo-${mesa.id_mesa}" class="metodo-pago">
                    <option value="efectivo" ${metodoPrevio === 'efectivo' ? 'selected' : ''}>💵 Efectivo</option>
                    <option value="tarjeta" ${metodoPrevio === 'tarjeta' ? 'selected' : ''}>💳 Tarjeta (Sandbox)</option>
                </select>
                <button class="btn-pagar" onclick="cerrarCuentaMesa(${mesa.id_mesa}, ${mesa.total_cuenta})">CERRAR CUENTA</button>
            `;
            cont.appendChild(card);
        });
    } catch (e) { 
        console.error("Error cargando pedidos:", e); 
    }
}

async function cerrarCuentaMesa(id_mesa, monto) {
    const metodo = document.getElementById(`metodo-${id_mesa}`).value;

    if (metodo === 'tarjeta') {
        try {
            // Buscamos los datos reales del pedido para enviarlos a MP
            const resPedidos = await fetch(API_PEDIDOS);
            const pedidos = await resPedidos.json();
            const pedidoActual = pedidos.find(p => p.id_mesa == id_mesa && p.estado !== 'pagado');

            if (!pedidoActual) return alert("No se encontró un pedido activo para esta mesa.");

            const resMP = await fetch(`${API_PAGOS}/crear-preferencia`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    items: pedidoActual.items, // ENVIAR LOS PRODUCTOS REALES
                    id_pedido: pedidoActual.id_pedido 
                })
            });
            
            const dataMP = await resMP.json();

            if (!dataMP.init_point) {
                console.error("Error detallado del servidor:", dataMP);
                alert("❌ ERROR: El servidor no devolvió un link de pago. Revisa la consola de Node.js.");
                return;
            }

            const win = window.open(dataMP.init_point, '_blank');
            if (!win) return alert("❌ Ventana bloqueada. Permite los pop-ups.");

            const confirmacion = confirm("💳 ¿Pago exitoso? Haz clic en Aceptar para generar el Token.");
            if (!confirmacion) return;

        } catch (e) {
            return alert("Error de conexión con el servidor de pagos.");
        }
    }

    // Proceso de cierre final (Efectivo o Tarjeta confirmada)
    try {
        const response = await fetch(`${API_PEDIDOS}/cerrar-cuenta`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_mesa: parseInt(id_mesa), metodo_pago: metodo })
        });
        const data = await response.json();
        if (data.success) {
            alert(`💰 CUENTA CERRADA\n🎟️ TOKEN: ${data.token}`);
            cargarPedidos(); 
        }
    } catch (e) { alert("Error al finalizar la cuenta."); }
}