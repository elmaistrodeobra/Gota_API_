
// ---------- API de Wallhaven ----------
const URL_WALLHAVEN = 'https://wallhaven.cc/api/v1/search?q=underwater&purity=100';
const URL_PROXY_CORS = 'https://api.allorigins.win/raw?url=';
const CLAVE_CACHE_WALLHAVEN = 'gota_wallhaven_cache_v1';
const MINUTOS_CACHE_WALLHAVEN = 10; 
const MAX_FONDOS_WALLHAVEN = 10;
const PRECIOS_WALLHAVEN = [20, 30, 40, 50];

// fonditos!!
const RESPALDO_WALLHAVEN = [
    { id: 'yqwe5x', resolution: '3706x2822' },
    { id: '9oezrx', resolution: '3840x2160' },
    { id: 'rqwg31', resolution: '2880x1800' },
    { id: 'ogwgmp', resolution: '5000x2500' },
    { id: 'vp3gv3', resolution: '5472x3648' },
    { id: '6l7kex', resolution: '5472x3648' },
    { id: 'ogwx7p', resolution: '5472x3648' },
    { id: 'gwv81e', resolution: '5472x3648' },
    { id: '8gp3po', resolution: '5472x3648' },
    { id: 'zp2mvy', resolution: '5472x3648' }
].map((item) => ({
    id: item.id,
    resolution: item.resolution,
    thumbs: {
        large: `https://th.wallhaven.cc/lg/${item.id.slice(0, 2)}/${item.id}.jpg`,
        original: `https://th.wallhaven.cc/orig/${item.id.slice(0, 2)}/${item.id}.jpg`
    }
}));

// Fondos que llegaron de la API en esta visita (los comprados se guardan aparte en el estado)
let fondosWallhaven = [];

// Evita que un texto de la API rompa el HTML de las tarjetas
function escaparHtml(texto) {
    return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// La API no trae precio, así que se asigna uno fijo a partir del id (siempre el mismo para el mismo fondo)
function calcularPrecioWallhaven(idWallpaper) {
    let suma = 0;
    for (let i = 0; i < idWallpaper.length; i += 1) {
        suma += idWallpaper.charCodeAt(i);
    }
    return PRECIOS_WALLHAVEN[suma % PRECIOS_WALLHAVEN.length];
}

// Convierte un wallpaper de Wallhaven al mismo formato que los fondos de js/datos.js
function convertirWallpaperEnFondo(wallpaper) {
    return {
        id: `wh-${wallpaper.id}`,
        nombre: `Submarino ${wallpaper.id.toUpperCase()}`,
        archivoImagen: wallpaper.thumbs.original,   // imagen que usa el Dashboard como escena
        miniatura: wallpaper.thumbs.large,          // imagen de la tarjeta
        precio: calcularPrecioWallhaven(wallpaper.id),
        esEspecial: false,
        origen: 'wallhaven',
        resolucion: wallpaper.resolution
    };
}

// Pide los fondos a Wallhaven a través del proxy (o los toma de la memoria temporal si son recientes)
async function pedirWallpapersAWallhaven() {
    try {
        const guardado = JSON.parse(sessionStorage.getItem(CLAVE_CACHE_WALLHAVEN) || 'null');
        if (guardado && (Date.now() - guardado.guardadoEn) < MINUTOS_CACHE_WALLHAVEN * 60 * 1000) {
            return guardado.wallpapers;
        }
    } catch (error) {
        console.warn('No se pudo leer la memoria temporal de Wallhaven:', error);
    }

    const respuesta = await fetch(URL_PROXY_CORS + encodeURIComponent(URL_WALLHAVEN));
    if (!respuesta.ok) {
        throw new Error(`Wallhaven respondió con el código ${respuesta.status}`);
    }

    const json = await respuesta.json();
    const wallpapers = json.data
        .filter((wallpaper) => wallpaper.purity === 'sfw' && Number(wallpaper.ratio) >= 1.3)   // solo horizontales, para que sirvan de escena
        .slice(0, MAX_FONDOS_WALLHAVEN);

    try {
        sessionStorage.setItem(CLAVE_CACHE_WALLHAVEN, JSON.stringify({ guardadoEn: Date.now(), wallpapers }));
    } catch (error) {
        console.warn('No se pudo guardar la memoria temporal de Wallhaven:', error);
    }

    return wallpapers;
}

// Carga los fondos de la API y vuelve a dibujar el carrusel; si la API no responde usa el respaldo
async function cargarFondosWallhaven() {
    const alerta = document.getElementById('alertaInventario');
    mostrarMensajeFormulario(alerta, 'Cargando fondos submarinos desde Wallhaven...', 'info');

    try {
        const wallpapers = await pedirWallpapersAWallhaven();
        fondosWallhaven = wallpapers.map(convertirWallpaperEnFondo);
        limpiarMensajeFormulario(alerta);
    } catch (error) {
        console.warn('Wallhaven no respondió, se usan los fondos de respaldo:', error);
        fondosWallhaven = RESPALDO_WALLHAVEN.map(convertirWallpaperEnFondo);
        mostrarMensajeFormulario(alerta, 'No se pudo conectar con Wallhaven en este momento. Se muestran fondos submarinos guardados de Wallhaven.', 'warning');
    }

    renderizarInventario();
}

// Catálogo = fondos guardados (locales y ya comprados) + fondos nuevos de la API
function obtenerCatalogoFondos(estado) {
    const idsGuardados = new Set(estado.fondos.map((fondo) => fondo.id));
    const fondosNuevos = fondosWallhaven.filter((fondo) => !idsGuardados.has(fondo.id));
    return estado.fondos.concat(fondosNuevos);
}

// ---------- Carrusel de fondos ----------
function renderizarInventario() {
    const estado = obtenerEstadoGota();
    const usuario = obtenerUsuarioActual(estado);
    const contenedor = document.getElementById('contenedorFondos');
    if (!usuario || !contenedor) return;

    const desbloqueados = Array.isArray(usuario.fondosDesbloqueadosIds)
        ? usuario.fondosDesbloqueadosIds
        : [1];

    const posicionCarrusel = contenedor.scrollLeft;
    contenedor.innerHTML = '';

    obtenerCatalogoFondos(estado).forEach((fondo) => {
        const tieneFondo = desbloqueados.includes(fondo.id);
        const estaEquipado = usuario.fondoEquipadoId === fondo.id;

        const col = document.createElement('div');
        col.className = 'gota-carrusel-item';

        let textoBoton = fondo.precio === 0 ? 'Desbloquear gratis' : `Comprar ($${fondo.precio})`;
        let claseBoton = 'btn gota-btn-rosa w-100';

        if (estaEquipado) {
            textoBoton = '✓ Equipado en Dashboard';
            claseBoton = 'btn btn-success fw-bold gota-btn-icono w-100';
        } else if (tieneFondo) {
            textoBoton = 'Equipar fondo';
            claseBoton = 'btn btn-primary fw-bold gota-btn-icono w-100';
        }

        let badgeTipo = '<span class="badge bg-info text-dark">Escena</span>';
        if (fondo.origen === 'wallhaven') {
            badgeTipo = '<span class="badge bg-primary">Wallhaven</span>';
        } else if (fondo.esEspecial) {
            badgeTipo = '<span class="badge gota-badge-especial">Especial</span>';
        }

        const badgeEstado = estaEquipado
            ? '<span class="badge bg-success">Equipado</span>'
            : (tieneFondo ? '<span class="badge bg-secondary">En inventario</span>' : '<span class="badge bg-light text-dark border">Bloqueado</span>');

        const detalleResolucion = fondo.resolucion
            ? `<p class="small mb-0 gota-texto-suave">Resolución: ${escaparHtml(fondo.resolucion)}</p>`
            : '';

        col.innerHTML = `
            <article class="gota-fondo-card h-100 d-flex flex-column justify-content-between ${estaEquipado ? 'gota-fondo-equipado' : ''}">
                <div>
                    <img src="${escaparHtml(fondo.miniatura || fondo.archivoImagen)}" alt="${escaparHtml(fondo.nombre)}" class="gota-fondo-preview" loading="lazy" onerror="this.onerror=null; this.src='img/fondoprincipal.png';">
                    <div class="p-3">
                        <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                            ${badgeTipo}
                            ${badgeEstado}
                        </div>
                        <h2 class="h5 fw-bold mb-1">${escaparHtml(fondo.nombre)}</h2>
                        <p class="small mb-0 gota-texto-suave">
                            Costo: <strong>${fondo.precio === 0 ? 'Gratis' : `$${fondo.precio}.00`}</strong>
                        </p>
                        ${detalleResolucion}
                    </div>
                </div>
                <div class="px-3 pb-3">
                    <button type="button" class="${claseBoton}" data-fondo-id="${escaparHtml(fondo.id)}">
                        ${textoBoton}
                    </button>
                </div>
            </article>
        `;

        const btn = col.querySelector('button');
        btn.addEventListener('click', () => manejarAccionFondo(fondo.id));
        contenedor.appendChild(col);
    });

    // Mantiene el carrusel donde estaba después de comprar, equipar o cargar la API
    contenedor.style.scrollBehavior = 'auto';
    contenedor.scrollLeft = posicionCarrusel;
    contenedor.style.scrollBehavior = '';
    actualizarFlechasCarrusel();
}

// Activa o desactiva las flechas según la posición del carrusel
function actualizarFlechasCarrusel() {
    const contenedor = document.getElementById('contenedorFondos');
    const btnPrev = document.getElementById('btnCarruselPrev');
    const btnNext = document.getElementById('btnCarruselNext');
    if (!contenedor || !btnPrev || !btnNext) return;

    const maximo = contenedor.scrollWidth - contenedor.clientWidth;
    btnPrev.disabled = contenedor.scrollLeft <= 2;
    btnNext.disabled = contenedor.scrollLeft >= maximo - 2;
}

function moverCarrusel(direccion) {
    const contenedor = document.getElementById('contenedorFondos');
    contenedor.scrollBy({ left: direccion * contenedor.clientWidth * 0.8, behavior: 'smooth' });
}

// ---------- Comprar y equipar ----------
function manejarAccionFondo(fondoId) {
    const alerta = document.getElementById('alertaInventario');
    limpiarMensajeFormulario(alerta);

    const estado = obtenerEstadoGota();
    const usuario = obtenerUsuarioActual(estado);
    const fondo = obtenerCatalogoFondos(estado).find((f) => f.id === fondoId);
    if (!usuario || !fondo) return;

    if (!Array.isArray(usuario.fondosDesbloqueadosIds)) {
        usuario.fondosDesbloqueadosIds = [1];
    }

    const yaDesbloqueado = usuario.fondosDesbloqueadosIds.includes(fondo.id);

    if (!yaDesbloqueado) {
        const costo = Number(fondo.precio || 0);
        if (Number(usuario.monedas || 0) < costo) {
            mostrarMensajeFormulario(
                alerta,
                `No tienes suficientes monedas para "${fondo.nombre}". Te faltan $${costo - Number(usuario.monedas || 0)}.00.`,
                'warning'
            );
            return;
        }

        // Un fondo de Wallhaven se guarda en el catálogo al comprarlo, para que el Dashboard pueda mostrarlo
        if (!estado.fondos.some((f) => f.id === fondo.id)) {
            estado.fondos.push(fondo);
        }

        usuario.monedas = Number(usuario.monedas || 0) - costo;
        usuario.fondosDesbloqueadosIds.push(fondo.id);
        usuario.fondoEquipadoId = fondo.id;
        guardarEstadoGota(estado);
        actualizarInterfazComun();
        renderizarInventario();
        mostrarMensajeFormulario(
            alerta,
            `¡Desbloqueaste y equipaste "${fondo.nombre}"! Revisa tu escena en Dashboard.`,
            'success'
        );
        return;
    }

    usuario.fondoEquipadoId = fondo.id;
    guardarEstadoGota(estado);
    actualizarInterfazComun();
    renderizarInventario();
    mostrarMensajeFormulario(
        alerta,
        `Fondo "${fondo.nombre}" equipado para tu Dashboard.`,
        'info'
    );
}

document.addEventListener('DOMContentLoaded', () => {
    const sesion = protegerRuta();
    if (!sesion) return;

    // Primero se muestran los fondos guardados y luego se suman los de la API
    renderizarInventario();

    document.getElementById('btnCarruselPrev').addEventListener('click', () => moverCarrusel(-1));
    document.getElementById('btnCarruselNext').addEventListener('click', () => moverCarrusel(1));
    document.getElementById('contenedorFondos').addEventListener('scroll', actualizarFlechasCarrusel);
    window.addEventListener('resize', actualizarFlechasCarrusel);

    cargarFondosWallhaven();
});
