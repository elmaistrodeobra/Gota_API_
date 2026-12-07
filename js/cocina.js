function avisoProximamente(event) {
    event.preventDefault();
    Swal.fire({
        title: 'Próximamente',
        text: 'Esta sección todavía no está disponible en el prototipo.',
        icon: 'info',
        confirmButtonText: 'Entendido'
    });
}

// Muestra un aviso pequeño en la esquina cuando la mascota 3D no se puede ver
function avisarMascota(mensaje) {
    console.error(mensaje);
    if (typeof Swal === 'undefined') return;
    Swal.fire({
        toast: true,
        position: 'bottom-end',
        icon: 'warning',
        title: mensaje,
        showConfirmButton: false,
        timer: 8000
    });
}

function toggleMenu() {
    const cuadro = document.getElementById('cuadroMenu');
    cuadro.classList.toggle('activo');
}

function mostrarMensajeMonedas() {
    const mensaje = document.createElement('div');
    const layer = document.querySelector('.interface-layer');
    if (layer) {
        mensaje.className = 'alerta-monedas';
        mensaje.innerText = '💰 ¡Ganaste 5 monedas!';
        layer.appendChild(mensaje);
        setTimeout(() => {
            mensaje.remove();
        }, 1500);
    }
}

const listaComidas = [
    "img/comida.png",
    "img/comida_2.png",
    "img/comida_3.png"
];

const ESPERA_COMIDA_SEGUNDOS = 2 * 60 * 60;   // 2 horas entre comidas
const MONEDAS_POR_COMIDA = 5;

let indiceActual = 0;
let ejecutandoAnimacion = false;
let intervaloContador = null;

function cambiarComida(direccion) {
    if (ejecutandoAnimacion) return; 
    indiceActual += direccion;
    if (indiceActual >= listaComidas.length) indiceActual = 0;
    else if (indiceActual < 0) indiceActual = listaComidas.length - 1;

    document.getElementById('item-comida').src = listaComidas[indiceActual];
}

// Segundos que faltan para poder volver a comer (0 si ya puede)
function segundosRestantesComida(usuario) {
    if (!usuario || !usuario.ultimaComidaTimestamp) return 0;
    const fin = Number(usuario.ultimaComidaTimestamp) + ESPERA_COMIDA_SEGUNDOS * 1000;
    return Math.max(0, Math.ceil((fin - Date.now()) / 1000));
}

// Simula el servidor: revisa la espera, suma las monedas y guarda el estado
function alimentarMascota() {
    if (ejecutandoAnimacion) return;

    const estado = obtenerEstadoGota();
    const usuario = obtenerUsuarioActual(estado);
    if (!usuario) return;

    const restante = segundosRestantesComida(usuario);
    if (restante > 0) {
        iniciarContadorVisual(restante);
        return;
    }

    usuario.monedas = Number(usuario.monedas || 0) + MONEDAS_POR_COMIDA;
    usuario.ultimaComidaTimestamp = Date.now();
    guardarEstadoGota(estado);
    actualizarInterfazComun();

    mostrarMensajeMonedas();
    iniciarSecuenciaAnimacion();
}

function iniciarSecuenciaAnimacion() {
    ejecutandoAnimacion = true;
    const comida = document.getElementById('item-comida');
    const contenedor3D = document.getElementById('contenedor-3d');
    const contenedorGif = document.getElementById('contenedor-gif');
    const gifComer = document.getElementById('gif-comer');

    comida.classList.add('animacion-comer');

    setTimeout(() => {
        contenedor3D.style.display = 'none';
        contenedorGif.style.display = 'block';
        gifComer.src = "img/comiendo.gif?t=" + new Date().getTime();

        setTimeout(() => {
            contenedorGif.style.display = 'none';
            contenedor3D.style.display = 'block';
            comida.style.transition = 'none';
            comida.classList.remove('animacion-comer');

            setTimeout(() => {
                comida.style.transition = 'transform 0.8s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.4s ease 0.4s';
                ejecutandoAnimacion = false;
                iniciarContadorVisual(ESPERA_COMIDA_SEGUNDOS); 
            }, 50);
        }, 1500);
    }, 800); 
}

function iniciarContadorVisual(segundos) {
    clearInterval(intervaloContador);
    const capaContador = document.getElementById('contador-bloqueo');
    const textoReloj = document.getElementById('tiempo-reloj');
    const comida = document.getElementById('item-comida');

    if (!capaContador || !comida) return;

    capaContador.style.display = 'block';
    comida.style.pointerEvents = 'none';
    comida.style.opacity = '0.5';        

    function actualizarReloj() {
        if (segundos <= 0) {
            clearInterval(intervaloContador);
            capaContador.style.display = 'none';
            comida.style.pointerEvents = 'auto'; 
            comida.style.opacity = '1';          
            return;
        }
        segundos--;
        let hrs = Math.floor(segundos / 3600);
        let mins = Math.floor((segundos % 3600) / 60);
        let secs = segundos % 60;
        textoReloj.innerText = `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    actualizarReloj();
    intervaloContador = setInterval(actualizarReloj, 1000);
}

window.addEventListener('click', () => {
    const musica = document.getElementById('musica-fondo');
    if (musica && musica.paused) {
        musica.play().catch(err => console.log("Audio retenido:", err));
    }
}, { once: true });

document.addEventListener("DOMContentLoaded", () => {
    const sesion = protegerRuta();
    if (!sesion) return;
    // Diagnóstico de la mascota 3D: si no se ve, avisa en pantalla y dice por qué
    const visorMascota = document.getElementById('visorMascota');
    if (location.protocol === 'file:') {
        avisarMascota('Para ver a Gota en 3D abre el proyecto con Live Server, no con doble clic.');
    } else if (!customElements.get('model-viewer')) {
        avisarMascota('No se cargó la librería 3D (model-viewer.min.js).');
    }
    if (visorMascota) {
        visorMascota.addEventListener('error', () => {
            avisarMascota('No se pudo cargar el modelo 3D de Gota (GotaAnimadaPose1.glb).');
        });
    }

    const estado = obtenerEstadoGota();
    const usuario = obtenerUsuarioActual(estado);
    if (!usuario) return;

    // Si todavía está en espera, se muestra el contador desde el inicio
    const restante = segundosRestantesComida(usuario);
    if (restante > 0) {
        iniciarContadorVisual(restante);
    }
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
