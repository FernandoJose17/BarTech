// Definimos las URLs correctamente
const API_BASE = 'http://localhost:3000/api';
const API_PAGOS = `${API_BASE}/pagos`;
const API_PEDIDOS = `${API_BASE}/pedidos`;

let pedidoActual = null;
let tokenActual = null;

// 1. Validar el token que el cliente trae
async function validarSalida() {
    // Definimos las rutas dentro o fuera si no las tienes
    const API_BASE = 'http://localhost:3000/api';
    const API_PAGOS = `${API_BASE}/pagos`;
    const API_PEDIDOS = `${API_BASE}/pedidos`;

    const inputToken = document.getElementById('codigo-salida');
    const token = inputToken.value.trim().toUpperCase();
    
    if (!token) return alert('Por favor, escribe el código.');

    try {
        const res = await fetch(`${API_PAGOS}/validar/${token}`);
        const data = await res.json();

        if (!res.ok) return alert(data.mensaje || "Token inválido");

        // IMPORTANTE: Según tu controlador de pagos, el ID está en data.info.id_pedido
        const id_pedido = data.info.id_pedido;

        const resPedido = await fetch(`${API_PEDIDOS}/${id_pedido}`);
        pedidoActual = await resPedido.json();
        
        tokenActual = token;
        renderPedidoDetalle(); 
        
        // CORRECCIÓN: Usamos el ID del pedido en lugar de una variable inexistente
        alert(`✅ Código validado correctamente para el pedido #${id_pedido}`);

    } catch (e) {
        console.error(e);
        alert('Error al conectar con el servidor');
    }
}

// 2. Mostrar detalle del pedido en pantalla (Tu función estaba bien, solo asegúrate que se llame igual)
function renderPedidoDetalle() {
    if (!pedidoActual) return;
    
    const lista = document.getElementById('detalle-pedido');
    lista.innerHTML = '';

    const items = pedidoActual.items || [];
    items.forEach(i => {
        const li = document.createElement('li');
        li.style.listStyle = 'none';
        li.style.padding = '5px 0';
        li.innerText = `🔹 ${i.nombre} x${i.cantidad} - $${(i.subtotal || 0).toFixed(2)}`;
        lista.appendChild(li);
    });

    document.getElementById('total').innerText = parseFloat(pedidoActual.total || 0).toFixed(2);
    
    const estadoTxt = document.getElementById('estado-pago');
    estadoTxt.innerText = 'Estado: PAGADO ✅';
    estadoTxt.style.color = '#4caf50';
    
    document.getElementById('btn-salida').disabled = false;
}

// 3. Autorizar salida
async function autorizarSalida() {
    if (!tokenActual) return;
    alert('Salida autorizada ✅. ¡Buen viaje!');
    location.reload(); // Recargamos para limpiar todo
}