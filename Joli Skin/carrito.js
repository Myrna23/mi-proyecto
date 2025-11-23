// ----------------------------------------------------
// NUEVA FUNCIÓN: Añadir Producto Relacionado con 1 unidad
// ----------------------------------------------------

function handleAddRelatedToCart() {
    // 'this' se refiere al botón que fue clickeado
    const id = this.dataset.id;
    const nombre = this.dataset.nombre;
    
    // CORRECCIÓN: Solamente se necesita el valor del data-precio para convertirlo a número
    const precioUnitario = parseFloat(this.dataset.precio); 
    
    const fragancia = this.dataset.fragancia;
    const cantidad = 1; // Cantidad fija de 1 para la compra rápida

    // 1. Crear el objeto del producto a añadir
    const newItem = {
        id: id,
        nombre: nombre,
        fragancia: fragancia,
        precioUnitario: precioUnitario,
        cantidad: cantidad,
        total: precioUnitario * cantidad // Usa el precio que acabamos de obtener
    };

    // 2. Añadir el ítem al carrito (Misma lógica que la principal)
    let cart = getCart();
    
    const existingItemIndex = cart.findIndex(item => item.fragancia === fragancia);

    if (existingItemIndex > -1) {
        cart[existingItemIndex].cantidad += cantidad;
        cart[existingItemIndex].total = cart[existingItemIndex].precioUnitario * cart[existingItemIndex].cantidad;
    } else {
        cart.push(newItem);
    }

    // 3. Guardar, actualizar contador y dar feedback
    saveCart(cart);
    updateCartCounter();
    
    alert(`${cantidad} x ${fragancia} añadidos al carrito. ¡Rápido y listo, SOFI!`);

    // Deshabilitar el botón un momento
    this.disabled = true;
    setTimeout(() => { this.disabled = false; }, 1000);

}
/* Este código asume que también incluiste las funciones getCart() 
   y CART_STORAGE_KEY de tu página de producto. 
*/

function displayOrderSummary() {
    const cart = getCart(); // Usamos la función que ya creaste
    const listElement = document.getElementById('lista-productos-pago');
    let subtotal = 0;

    listElement.innerHTML = ''; // Limpiar lista

    if (cart.length === 0) {
        listElement.innerHTML = '<li>Tu carrito está vacío.</li>';
        return;
    }

    cart.forEach(item => {
        const itemTotal = item.cantidad * item.precioUnitario;
        subtotal += itemTotal;
        
        const listItem = document.createElement('li');
        listItem.textContent = `${item.cantidad} x ${item.nombre} (${item.fragancia}) - $${itemTotal.toFixed(2)} MXN`;
        listElement.appendChild(listItem);
    });

    // Mostrar el total final
    document.getElementById('total-pago').textContent = `$${subtotal.toFixed(2)} MXN`;
}

function handlePaymentSubmission(event) {
    event.preventDefault(); // Evita que el formulario se envíe realmente
    
    // Aquí puedes capturar los datos del formulario si quieres guardarlos
    const nombre = document.getElementById('nombre').value;
    
    // 1. Simular el procesamiento del pago (aquí iría la lógica real de una pasarela)
    alert(`¡Gracias por tu compra, ${nombre}! Tu pedido ha sido procesado. \n\nTotal pagado: ${document.getElementById('total-pago').textContent}`);
    
    // 2. IMPORTANTE: Limpiar el carrito después de la compra exitosa
    localStorage.removeItem(CART_STORAGE_KEY);
    
    // 3. Redirigir al cliente a una página de confirmación
    window.location.href = 'confirmacion.html'; 
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    // Muestra los productos del carrito
    displayOrderSummary(); 

    // Añadir el listener al formulario
    const form = document.getElementById('formulario-envio');
    if (form) {
        form.addEventListener('submit', handlePaymentSubmission);
    }
});
/**
 * Elimina un ítem del carrito.
 * @param {HTMLElement} button - El botón de eliminar que fue presionado.
 */
function removeItem(button) {
    const index = parseInt(button.dataset.index, 10);
    let cart = getCart();
    
    // Eliminar el ítem del array. El 1 es para eliminar solo 1 elemento.
    cart.splice(index, 1); 
    
    saveCart(cart);
    renderCart(); // Vuelve a dibujar la tabla para reflejar el cambio
}
// ... dentro de la función renderCart()
cart.forEach((item, index) => {
    // ...
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${item.nombre}</td>
        <td>${item.fragancia}</td>
        <td>$${item.precioUnitario.toFixed(2)} MXN</td>
        <td>$${itemTotal.toFixed(2)} MXN</td>
        <td>
            <button class="boton-eliminar" data-index="${index}" onclick="removeItem(this)">
                <i class="material-icons">delete</i>
            </button>
        </td>
    `;
    tbody.appendChild(row);
});
// ...
// ----------------------------------------------------
// VARIABLES Y UTILIDADES GLOBALES (Replicadas del detalle)
// ----------------------------------------------------
const CART_STORAGE_KEY = 'joli_shopping_cart'; 
const TAXA_ENVIO = 80; // Costo de envío fijo de ejemplo
const IVA_RATE = 0.16; // 16% de IVA de ejemplo

/**
 * Recupera el carrito guardado en localStorage.
 * @returns {Array} El contenido del carrito.
 */
function getCart() {
    try {
        const cartJSON = localStorage.getItem(CART_STORAGE_KEY);
        return cartJSON ? JSON.parse(cartJSON) : [];
    } catch (e) {
        console.error("Error al recuperar el carrito:", e);
        return [];
    }
}

/**
 * Guarda el contenido del carrito en localStorage.
 * @param {Array} cart - El array actualizado del carrito.
 */
function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

// ----------------------------------------------------
// FUNCIÓN PRINCIPAL: DIBUJAR EL CARRITO Y CALCULAR TOTALES
// ----------------------------------------------------

function renderCart() {
    const cart = getCart();
    const tbody = document.getElementById('cuerpo-tabla-carrito');
    const totalElement = document.getElementById('total-final');
    const subtotalElement = document.getElementById('subtotal-productos');
    const envioElement = document.getElementById('costo-envio');

    let subtotal = 0;
    tbody.innerHTML = ''; // Limpiar la tabla antes de renderizar

    if (cart.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="carrito-vacio">Tu carrito está vacío. ¡Empieza a llenarlo!</td></tr>';
        totalElement.textContent = '$0.00 MXN';
        subtotalElement.textContent = '$0.00 MXN';
        envioElement.textContent = '$0.00 MXN';
        // Desactivar el botón de pagar si no hay productos
        const botonPagar = document.getElementById('boton-pagar');
        if(botonPagar) botonPagar.disabled = true;
        return;
    }

    cart.forEach((item, index) => {
        const itemTotal = item.cantidad * item.precioUnitario;
        subtotal += itemTotal;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.nombre}</td>
            <td>${item.fragancia}</td>
            <td>$${item.precioUnitario.toFixed(2)} MXN</td>
            <td>
                <input type="number" 
                       value="${item.cantidad}" 
                       min="1" max="100" 
                       data-index="${index}" 
                       onchange="updateQuantity(this)"
                       aria-label="Cantidad de ${item.fragancia}">
            </td>
            <td>$${itemTotal.toFixed(2)} MXN</td>
            <td>
                <button class="boton-eliminar" data-index="${index}" onclick="removeItem(this)" aria-label="Eliminar ${item.fragancia} del carrito">
                    <i class="material-icons" aria-hidden="true">delete</i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });

    // CÁLCULO DE TOTALES
    const costoEnvio = TAXA_ENVIO;
    const totalGeneral = subtotal + costoEnvio;

    subtotalElement.textContent = `$${subtotal.toFixed(2)} MXN`;
    envioElement.textContent = `$${costoEnvio.toFixed(2)} MXN`;
    totalElement.textContent = `$${totalGeneral.toFixed(2)} MXN`;
}

// ----------------------------------------------------
// FUNCIONES DE MANIPULACIÓN (Eliminar y Actualizar)
// ----------------------------------------------------

/**
 * Elimina un ítem del carrito.
 * @param {HTMLElement} button - El botón de eliminar que fue presionado.
 */
function removeItem(button) {
    const index = parseInt(button.dataset.index, 10);
    let cart = getCart();
    
    // Eliminar el ítem del array
    cart.splice(index, 1); 
    
    saveCart(cart);
    renderCart(); // Vuelve a dibujar la tabla
}

/**
 * Actualiza la cantidad de un producto en el carrito.
 * (Añadido para mejorar la usabilidad del carrito)
 * @param {HTMLElement} input - El campo de cantidad que fue modificado.
 */
function updateQuantity(input) {
    const index = parseInt(input.dataset.index, 10);
    const newQuantity = parseInt(input.value, 10);
    
    if (newQuantity < 1) {
        // Opcional: Si ponen 0 o menos, eliminarlo o poner 1
        removeItem(input);
        return;
    }
    
    let cart = getCart();
    if (cart[index]) {
        cart[index].cantidad = newQuantity;
        cart[index].total = cart[index].precioUnitario * newQuantity;
        saveCart(cart);
        renderCart(); // Vuelve a dibujar la tabla
    }
}

// ----------------------------------------------------
// FUNCIÓN FINAL DE PAGO
// ----------------------------------------------------

/**
 * Procesa la simulación de pago.
 * @param {Event} event - El evento de envío del formulario.
 */
function handlePaymentSubmission(event) {
    event.preventDefault(); 
    
    const cart = getCart();

    if (cart.length === 0) {
        alert("Tu carrito está vacío. No hay nada que pagar.");
        return;
    }

    // Captura los datos del formulario (ejemplo)
    const nombre = document.getElementById('nombre').value;
    const totalPagado = document.getElementById('total-final').textContent;
    
    // 1. Simular el procesamiento del pago 
    alert(`¡Gracias por tu compra,  Tu pedido ha sido procesado a nombre de. \n\nTotal pagado: ${totalPagado}`);
    
    // 2. IMPORTANTE: Limpiar el carrito después de la compra exitosa
    localStorage.removeItem(CART_STORAGE_KEY);
    
    // 3. Redirigir al cliente a una página de confirmación
    // window.location.href = 'confirmacion.html'; 
    // Por ahora, solo refrescamos la página para mostrar el carrito vacío:
    renderCart(); 
}

// ----------------------------------------------------
// INICIALIZACIÓN
// ----------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    // 1. Dibuja el carrito al cargar la página
    renderCart(); 

    // 2. Añadir el listener al formulario de pago
    const form = document.getElementById('formulario-envio');
    if (form) {
        form.addEventListener('submit', handlePaymentSubmission);
    }
});