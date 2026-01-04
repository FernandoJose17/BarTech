let pedido = [];

function agregarPedido(nombre, precio) {
    pedido.push({ nombre, precio });
    mostrarPedido();
}

function mostrarPedido() {
    const lista = document.getElementById("pedido");
    lista.innerHTML = "";

    pedido.forEach(p => {
        const li = document.createElement("li");
        li.textContent = `${p.nombre} - $${p.precio}`;
        lista.appendChild(li);
    });
}

function enviarPedido() {
    fetch("http://localhost:3000/pedidos", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(pedido)
    })
    .then(res => res.json())
    .then(() => {
        alert("Pedido enviado correctamente");
        pedido = [];
        mostrarPedido();
    })
    .catch(err => console.error(err));
}
