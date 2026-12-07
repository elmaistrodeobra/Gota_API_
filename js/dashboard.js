function avisoProximamente(event) {
    event.preventDefault();
    Swal.fire({
        title: 'Próximamente',
        text: 'Esta sección todavía no está disponible en el prototipo.',
        icon: 'info',
        confirmButtonText: 'Entendido'
    });
}

// Muestra un aviso pequeño en la esquina cuando gota no se puede ver!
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

window.addEventListener('click', () => {
    const musica = document.getElementById('musica-fondo');
    if (musica && musica.paused) {
        musica.play()
            .then(() => console.log("🎵 Sonido cargado con éxito"))
            .catch(err => console.log("⚠️ Bloqueado por navegador:", err));
    }
}, { once: true });

let estadoSillon = 'de_pie'; 

const DURACION_GIF_SENTARSE = 2000;   
const DURACION_GIF_LEVANTARSE = 2000;  

const rutaGifSentarse = "img/Gotasentada.gif";
const rutaGifLevantarse = "img/Gotasentadoreverse.gif";

function toggleSillon() {
    const visor3D = document.getElementById('visorMascota');
    const imgGif = document.getElementById('imgAnimacionGif');
    const imgFijo = document.getElementById('imgSentadoFijo');

    if (estadoSillon === 'animando') return; 

    if (estadoSillon === 'de_pie') {
        estadoSillon = 'animando';

        visor3D.style.display = 'none';
        imgFijo.style.display = 'none';

        imgGif.src = '';
        imgGif.src = rutaGifSentarse + '?t=' + new Date().getTime();
        imgGif.style.display = 'block';

        setTimeout(() => {
            imgGif.style.display = 'none';
            imgFijo.style.display = 'block';
            estadoSillon = 'sentado';
        }, DURACION_GIF_SENTARSE);

    } else if (estadoSillon === 'sentado') {
        estadoSillon = 'animando';

        imgFijo.style.display = 'none';

        imgGif.src = '';
        imgGif.src = rutaGifLevantarse + '?t=' + new Date().getTime(); 
        imgGif.style.display = 'block';

        setTimeout(() => {
            imgGif.style.display = 'none';
            visor3D.style.display = 'block';
            estadoSillon = 'de_pie';
        }, DURACION_GIF_LEVANTARSE);
    }
}

let estadoMascota = "Zen";
const frases = {
    "Zen": [
        "Vas a todo dar ", 
        "Buena concientización del agua chaval ", 
        "Sos la ostia tio "
    ],
    "Alerta": [
        "No me quieres ver enojado o si? ", 
        "Te estas pasando de pistache ", 
        "Ojo piojo con ese consumo de agua "
    ],
    "Crisis": [
        "Estando muerto gastarías menos agua ", 
        "Mis ojos también te ven ", 
        "Sigue gastando agua, igual el mundo ya esta muerto "
    ]
};

function mostrarPensamiento() {
    if (document.querySelector('.burbuja-pensamiento')) return;

    const listaActual = frases[estadoMascota] || frases["Zen"]; 
    const fraseAleatoria = listaActual[Math.floor(Math.random() * listaActual.length)];

    const contenedor = document.querySelector('.mascota-container');
    const burbuja = document.createElement('div');
    burbuja.className = 'burbuja-pensamiento';
    burbuja.innerText = fraseAleatoria;

    contenedor.appendChild(burbuja);

    setTimeout(() => {
        burbuja.remove();
    }, 4000);
}

// Dibuja los 6 días de racha y el premio del día 7
function renderizarRacha(rachaActual) {
    const contenedor = document.getElementById('contenedorRachaSemanal');
    if (!contenedor) return;

    const dias = Number(rachaActual || 0);

    for (let dia = 1; dia <= 6; dia += 1) {
        const fila = document.createElement('div');
        fila.className = 'racha-dia';
        fila.innerHTML = `
            <span class="${dias >= dia ? 'gota-activa' : 'gota-inactiva'}">💧</span>
            <span>Día ${dia}</span>
        `;
        contenedor.appendChild(fila);
    }

    const premio = document.createElement('div');
    premio.className = 'racha-dia racha-dia-premio';
    premio.innerHTML = `
        <span class="${dias >= 7 ? 'gota-activa' : 'gota-inactiva'}">🎁</span>
        <span class="texto-premio">¡Premio!</span>
    `;
    contenedor.appendChild(premio);
}

document.addEventListener('DOMContentLoaded', () => {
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

    estadoMascota = usuario.estadoMascota || 'Zen';

    renderizarRacha(usuario.rachaActual);

    // Fondo equipado desde el inventario
    const fondoPantalla = document.getElementById('fondoDashboard');
    if (usuario.fondoEquipadoId && fondoPantalla) {
        const fondo = estado.fondos.find((f) => f.id === usuario.fondoEquipadoId);
        if (fondo && fondo.archivoImagen) {
            fondoPantalla.style.backgroundImage = `url('${fondo.archivoImagen}')`;
            if (fondo.archivoImagen.startsWith('http')) {
                fondoPantalla.style.backgroundSize = 'cover';
                fondoPantalla.style.backgroundPosition = 'center';
            }
        }
    }

    setTimeout(mostrarPensamiento, 2000);
    setInterval(mostrarPensamiento, 10000);
});
