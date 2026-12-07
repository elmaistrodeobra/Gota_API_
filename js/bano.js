const TIEMPO_MAXIMO_SEGUNDOS = 300; 
const LITROS_POR_MINUTO = 8;       

let tiempoRestante = TIEMPO_MAXIMO_SEGUNDOS;
let intervaloReloj = null;
let banoActivo = false;

const imgTina = document.getElementById('tina-boton');
const gifAnimacion = document.getElementById('animacion-gota');
const relojFlotante = document.getElementById('reloj-flotante');
const textoTiempo = document.getElementById('texto-tiempo');
const audio = document.getElementById('audio-bano');
const visorBano = document.getElementById('visorBano');

function darFormatoTiempo(segundos) {
    const min = Math.floor(segundos / 60);
    const seg = segundos % 60;
    return `${min.toString().padStart(2, '0')}:${seg.toString().padStart(2, '0')}`;
}

function iniciarBano() {
    if (banoActivo) return;
    banoActivo = true;
    tiempoRestante = TIEMPO_MAXIMO_SEGUNDOS;

    gifAnimacion.src = "img/GotaBañada.gif?t=" + new Date().getTime();
    gifAnimacion.style.display = 'block';
    visorBano.style.display = 'none';
    relojFlotante.style.display = 'flex';
    imgTina.style.pointerEvents = 'none'; 

    textoTiempo.innerText = darFormatoTiempo(tiempoRestante);

    if(audio) audio.play().catch(e => console.log(e));

    intervaloReloj = setInterval(() => {
        tiempoRestante--;
        textoTiempo.innerText = darFormatoTiempo(Math.max(0, tiempoRestante));

        if (tiempoRestante <= 0) detenerBano();
    }, 1000);
}

// Simula el servidor: guarda los litros del baño en el consumo, el historial y el estado de Gota
function registrarBanoSimulado(litrosGastados, segundosUsados) {
    const estado = obtenerEstadoGota();
    const usuario = obtenerUsuarioActual(estado);
    if (!usuario) return;

    reiniciarConsumoSiEsOtroDia(usuario);

    const metaDiaria = (usuario.familiares || 1) * 100;
    usuario.consumoAcumulado = Number((Number(usuario.consumoAcumulado || 0) + litrosGastados).toFixed(1));
    usuario.estadoMascota = calcularEstadoMascota(usuario.consumoAcumulado, metaDiaria);

    if (usuario.consumoAcumulado > (usuario.peorAhorro || 0)) {
        usuario.peorAhorro = usuario.consumoAcumulado;
    }

    estado.historialConsumo.unshift({
        id: Date.now(),
        usuarioId: usuario.id,
        fecha: formatearFechaCorta(),
        actividad: `Baño de mascota (${darFormatoTiempo(segundosUsados)})`,
        litros: litrosGastados
    });

    guardarEstadoGota(estado);
    actualizarInterfazComun();
}

function detenerBano() {
    if (!banoActivo) return;
    banoActivo = false;
    clearInterval(intervaloReloj);

    gifAnimacion.style.display = 'none';
    visorBano.style.display = 'block';
    relojFlotante.style.display = 'none';
    imgTina.style.pointerEvents = 'auto';
    if(audio) audio.pause();

    const segundosUsados = Math.max(1, TIEMPO_MAXIMO_SEGUNDOS - Math.max(0, tiempoRestante));
    const minutosUsados = segundosUsados / 60;
    const litrosGastados = Number((minutosUsados * LITROS_POR_MINUTO).toFixed(1));

    registrarBanoSimulado(litrosGastados, segundosUsados);

    Swal.fire({
        title: '¡Bañadita y limpia!',
        html: `
            <p class="bano-resumen-tiempo">
                Gota se bañó durante <b>${darFormatoTiempo(segundosUsados)}</b>.
            </p>
            <p class="bano-resumen-litros">
                💧 Gastaste aprox. ${litrosGastados} Litros de agua
            </p>
        `,
        icon: 'info',
        confirmButtonColor: '#3498db',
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
    document.getElementById('cuadroMenu').classList.toggle('activo');
}

// Ajustes y Tienda todavía no existen en el prototipo: muestra un aviso en lugar de un enlace roto
function avisoProximamente(event) {
    event.preventDefault();
    Swal.fire({
        title: 'Próximamente',
        text: 'Esta sección todavía no está disponible en el prototipo.',
        icon: 'info',
        confirmButtonText: 'Entendido'
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const sesion = protegerRuta();
    if (!sesion) return;
    // Diagnóstico de la mascota 3D: si no se ve, avisa en pantalla y dice por qué
    if (location.protocol === 'file:') {
        avisarMascota('Para ver a Gota en 3D abre el proyecto con Live Server, no con doble clic.');
    } else if (!customElements.get('model-viewer')) {
        avisarMascota('No se cargó la librería 3D (model-viewer.min.js).');
    }
    if (visorBano) {
        visorBano.addEventListener('error', () => {
            avisarMascota('No se pudo cargar el modelo 3D de Gota (GotaAnimadaPose1.glb).');
        });
    }
});

// Pantalla de carga: muestra un consejo para ahorrar agua y la oculta a los 6 segundos
document.addEventListener("DOMContentLoaded", () => {
    const consejosAgua = [
        "¡Presiona la bañera y báñate junto con GOTA antes de 5 minutos!."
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
