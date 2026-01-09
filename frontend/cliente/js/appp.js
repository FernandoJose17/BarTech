const API_BASE = 'http://localhost:3000/api';
const API_BEBIDAS = `${API_BASE}/bebidas`;
const API_MESAS = `${API_BASE}/mesas`;
const API_PEDIDOS = `${API_BASE}/pedidos`;
const API_CLIENTES = `${API_BASE}/clientes`;

let pedido = [];
let total = 0;
let id_cliente = localStorage.getItem('id_cliente') || null;

document.addEventListener('DOMContentLoaded', async () => {
    await cargarMesas();
    await cargarMenu();

    const filtro = document.getElementById('filtro-categoria');
    if (filtro) {
        filtro.addEventListener('change', async () => {
            await cargarMenu();
        });
    }
});

async function cargarMenu() {
    try {
        const filtro = document.getElementById('filtro-categoria');
        const id_cat = filtro ? filtro.value : "0";
        const res = await fetch(`${API_BEBIDAS}?id_categoria=${id_cat}`);
        const bebidas = await res.json();
        const cont = document.getElementById('menu-bebidas');
        
        cont.innerHTML = '';
        if (bebidas.length === 0) {
            cont.innerHTML = '<p style="color: white;">No hay bebidas en esta categoría.</p>';
            return;
        }

        bebidas.forEach(b => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h3>${b.nombre}</h3>
                <p>Precio: $${b.precio}</p>
                <p>Stock: <strong id="stock-${b.id_bebida}">${b.stock}</strong></p>
                <button ${b.stock <= 0 ? 'disabled' : ''} 
                    onclick="agregarPedido(${b.id_bebida}, '${b.nombre}', ${b.precio})">
                    ${b.stock <= 0 ? 'Agotado' : 'Agregar'}
                </button>
            `;
            cont.appendChild(card);
        });
    } catch (e) { console.error("Error cargando menú:", e); }
}

async function enviarPedido() {
    const nombreInput = document.getElementById('nombre-cliente').value.trim();
    const id_mesa = document.getElementById('mesa').value;

    if (!nombreInput) return alert("Por favor, escribe tu nombre");
    if (pedido.length === 0) return alert('El carrito está vacío');

    try {
        // 1. Registro o validación de cliente
        const nombreGuardado = localStorage.getItem('nombre_cliente');
        if (!id_cliente || nombreInput !== nombreGuardado) {
            const resPost = await fetch(API_CLIENTES, {
                method: 'POST',
                headers: {'Content-Type':'application/json'},
                body: JSON.stringify({ nombre: nombreInput })
            });
            
            if (resPost.ok) {
                const resBusqueda = await fetch(`${API_CLIENTES}?nombre=${encodeURIComponent(nombreInput)}`);
                const dataBusqueda = await resBusqueda.json();
                if (dataBusqueda.length > 0) {
                    id_cliente = dataBusqueda[0].id_cliente;
                    localStorage.setItem('id_cliente', id_cliente);
                    localStorage.setItem('nombre_cliente', nombreInput);
                }
            }
        }

        // 2. Enviar el Pedido
        const payload = { 
            id_cliente: parseInt(id_cliente), 
            id_mesa: parseInt(id_mesa), 
            items: pedido 
        };

const res = await fetch(`${API_PEDIDOS}/crear`, {

        method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(payload)
        });

      // DENTRO DE enviarPedido en appp.js
if (res.ok) {
    alert(`✅ ¡Pedido enviado con éxito!`);

    pedido = [];
    total = 0;
    renderPedido();

    // 🔴 ESTO ES CLAVE
    await cargarMesas();   // <-- aquí ya debe verse OCUPADA
    await cargarMenu();
    await verificarEstadoCuenta();
}
else {
            alert("Error al procesar el pedido en el servidor");
        }
    } catch (e) { 
        console.error("Error en enviarPedido:", e);
        alert("Hubo un fallo en la conexión");
    }
}

function agregarPedido(id, nombre, precio) {
    const item = pedido.find(p => p.id_bebida === id);
    if (item) item.cantidad++;
    else pedido.push({ id_bebida: id, nombre, precio, cantidad: 1 });
    total += precio;
    renderPedido();
}

function renderPedido() {
    const lista = document.getElementById('pedido');
    lista.innerHTML = '';
    pedido.forEach(p => {
        const li = document.createElement('li');
        li.textContent = `${p.nombre} x${p.cantidad} - $${(p.precio * p.cantidad).toFixed(2)}`;
        lista.appendChild(li);
    });
    document.getElementById('total').innerText = total.toFixed(2);
}

async function cargarHistorial(pedidos) {
    const tabla = document.getElementById('historial-consumos');
    const totalH = document.getElementById('total-cuenta-acumulada');
    if (!tabla) return;

    let html = '';
    let sumaTotal = 0;

    pedidos.forEach(p => {
        if (p.estado !== 'pagado' && p.items) {
            p.items.forEach(i => {
                const sub = i.subtotal || (i.precio ? i.precio * i.cantidad : 0);
                html += `
                    <tr>
                        <td>${i.nombre}</td>
                        <td>x${i.cantidad}</td>
                        <td>$${parseFloat(sub).toFixed(2)}</td>
                    </tr>`;
                sumaTotal += parseFloat(sub);
            });
        }
    });

    tabla.innerHTML = html || '<tr><td colspan="3">Sin consumos aún</td></tr>';
    if (totalH) totalH.innerText = sumaTotal.toFixed(2);
}

async function cargarMesas() {
    try {
        const select = document.getElementById('mesa');
        const mesaSeleccionada = select.value; // 👈 GUARDAMOS

        const res = await fetch(API_MESAS);
        const mesas = await res.json();

        select.innerHTML = '';

        mesas.forEach(m => {
            const opt = document.createElement('option');
            opt.value = m.id_mesa;
            opt.textContent = `Mesa ${m.numero} (${m.estado})`;

            // 👇 RESTAURAMOS SELECCIÓN
            if (String(m.id_mesa) === String(mesaSeleccionada)) {
                opt.selected = true;
            }

            select.appendChild(opt);
        });
    } catch (e) {
        console.error("Error mesas:", e);
    }
}


async function verificarEstadoCuenta() {
    if (!id_cliente) return;
    try {
        const res = await fetch(`${API_PEDIDOS}?id_cliente=${id_cliente}`);
        const pedidos = await res.json();
        await cargarHistorial(pedidos);
    } catch (e) { console.error(e); }
}
setInterval(() => {
    cargarMesas();
}, 5000);


setInterval(() => { if(id_cliente) verificarEstadoCuenta(); }, 10000);