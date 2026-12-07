// Aviso de que la tienda y los ajustes aun no funcionan!!
function avisoProximamente(event) {
    event.preventDefault();
    Swal.fire({
        title: 'Próximamente',
        text: 'Esta sección todavía no está disponible en el prototipo.',
        icon: 'info',
        confirmButtonText: 'Entendido'
    });
}

function toggleMenu() {
    const cuadro = document.getElementById('cuadroMenu');
    cuadro.classList.toggle('activo');
}

// Dibuja el historial del usuario actual, con búsqueda y filtro por actividad
function renderizarHistorial() {
    const estado = obtenerEstadoGota();
    const usuario = obtenerUsuarioActual(estado);
    const lista = document.getElementById('listaHistorial');
    const texto = (document.getElementById('buscarHistorial')?.value || '').trim().toLowerCase();
    const filtro = document.getElementById('filtroActividad')?.value || 'todas';
    lista.innerHTML = '';

    const registros = usuario
        ? estado.historialConsumo.filter((reg) => {
            const coincideUsuario = reg.usuarioId === usuario.id;
            const coincideTexto = !texto ||
                reg.actividad.toLowerCase().includes(texto) ||
                reg.fecha.toLowerCase().includes(texto) ||
                String(reg.litros).includes(texto);
            const coincideActividad = filtro === 'todas' || reg.actividad === filtro;
            return coincideUsuario && coincideTexto && coincideActividad;
        })
        : [];

    if (registros.length === 0) {
        const vacio = document.createElement('li');
        vacio.id = 'sinRegistros';
        vacio.textContent = (texto || filtro !== 'todas')
            ? 'No hay registros que coincidan con la búsqueda.'
            : 'Aún no tienes registros. ¡Comienza a ahorrar agua!';
        lista.appendChild(vacio);
        return;
    }

    registros.forEach((reg) => {
        const li = document.createElement('li');
        const fecha = document.createElement('strong');
        fecha.textContent = reg.fecha;
        li.appendChild(fecha);
        li.appendChild(document.createTextNode(` - ${reg.actividad} (${reg.litros}L)`));
        lista.appendChild(li);
    });
}

// Simula el servidor: valida, registra el consumo y avisa del resultado
function lanzarAlerta(event) {
    const select = document.getElementById('actividad');
    if (select.value === "") {
        Swal.fire({
            title: 'Error',
            text: 'Por favor, selecciona una actividad antes de enviar.',
            icon: 'error'
        });
        return;
    }

    const estado = obtenerEstadoGota();
    const actividad = estado.actividades.find((item) => item.id === select.value);

    const resultado = registrarConsumoSimulado(select.value);
    if (!resultado.exito) {
        Swal.fire({
            title: 'Error',
            text: resultado.mensaje,
            icon: 'error'
        });
        return;
    }

    Swal.fire({
        title: 'Reporte recibido',
        text: resultado.mensaje,
        icon: 'success',
        confirmButtonText: 'Aceptar'
    });

    if (actividad && actividad.monedas > 0) {
        mostrarMensajeMonedas(actividad.monedas);
    }

    actualizarInterfazComun();
    renderizarHistorial();
    select.value = "";
}

function mostrarMensajeMonedas(cantidad) {
    const contenedor = document.querySelector('.contenedor-principal');
    const div = document.createElement('div');
    div.className = 'alerta-monedas';
    div.innerText = `💰 ¡Ganaste ${cantidad} monedas!`;
    contenedor.appendChild(div);

    setTimeout(() => {
        div.remove();
    }, 1500);
}

window.addEventListener('click', () => {
    const musica = document.getElementById('musica-fondo');
    if (musica && musica.paused) {
        musica.play()
            .then(() => console.log("🎵 Sonido cargado con éxito"))
            .catch(err => console.log("⚠️ Bloqueado por el navegador:", err));
    }
}, { once: true });

document.addEventListener('DOMContentLoaded', () => {
    const sesion = protegerRuta();
    if (!sesion) return;

    // Las actividades salen de js/datos.js para que coincidan con lo que registra el prototipo
    const estado = obtenerEstadoGota();
    const select = document.getElementById('actividad');
    const filtro = document.getElementById('filtroActividad');

    estado.actividades.forEach((act) => {
        const option = document.createElement('option');
        option.value = act.id;
        option.textContent = `${act.nombre} (${act.litros}L)`;
        select.appendChild(option);

        const opcionFiltro = document.createElement('option');
        opcionFiltro.value = act.nombre;
        opcionFiltro.textContent = act.nombre;
        filtro.appendChild(opcionFiltro);
    });

    document.getElementById('buscarHistorial').addEventListener('input', renderizarHistorial);
    filtro.addEventListener('change', renderizarHistorial);

    renderizarHistorial();
});

// Pantalla de carga: muestra un consejo para ahorrar agua y la oculta a los 6 segundos
document.addEventListener("DOMContentLoaded", () => {
    const consejosAgua = [
        "Cierra la llave mientras te cepillas los dientes. Puedes ahorrar hasta 15 litros por minuto.",
        "Repara las fugas de tu hogar. ¡Una gota por segundo desperdicia 30 litros al día!",
        "Toma duchas cortas de máximo 5 minutos para ahorrar cientos de litros a la semana.",
        "Usa una cubeta para lavar el auto en lugar de la manguera.",
        "Recolecta el agua fría de la regadera mientras esperas a que salga caliente y úsala para tus plantas.",
        "Evita usar el inodoro como basurero. Cada descarga innecesaria gasta mucha agua.",
        "Utiliza la lavadora solo con cargas completas para maximizar el uso del agua."
    ];

    const textoConsejo = document.getElementById("textoConsejo");
    const pantallaCarga = document.getElementById("pantallaCarga");

    const consejoAleatorio = consejosAgua[Math.floor(Math.random() * consejosAgua.length)];
    textoConsejo.innerText = consejoAleatorio;

    setTimeout(() => {
        pantallaCarga.classList.add("carga-oculta");

        setTimeout(() => {
            pantallaCarga.remove();
        }, 800); 
    }, 6000);
});
