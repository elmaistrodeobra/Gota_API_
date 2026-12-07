// js/main.js - Lógica principal, simulación de estado e interactividad de Gota

const CLAVE_SESION_GOTA = 'gota_sesion_activa_v1';

function obtenerSesionActiva() {
    const raw = sessionStorage.getItem(CLAVE_SESION_GOTA);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch (error) {
        console.error('Error al leer la sesión:', error);
        return null;
    }
}

function guardarSesionActiva(usuario) {
    sessionStorage.setItem(CLAVE_SESION_GOTA, JSON.stringify({
        id: usuario.id,
        username: usuario.username,
        rol: usuario.rol,
        url: usuario.url || 'dashboard.html'
    }));
}

function cerrarSesionGota() {
    sessionStorage.removeItem(CLAVE_SESION_GOTA);
    window.location.href = 'index.html';
}

function obtenerUsuarioActual(estado) {
    const sesion = obtenerSesionActiva();
    if (!sesion) return null;
    return estado.usuarios.find((u) => u.id === sesion.id || u.username === sesion.username) || null;
}

function protegerRuta(rolRequerido = null) {
    const sesion = obtenerSesionActiva();

    if (!sesion) {
        alert('Acceso denegado. Inicia sesión para entrar a esta página.');
        window.location.href = 'index.html';
        return null;
    }

    if (rolRequerido && sesion.rol !== rolRequerido) {
        alert('Acceso denegado. Esta página es solo para administradores.');
        window.location.href = sesion.url || 'dashboard.html';
        return null;
    }

    return sesion;
}

function calcularEstadoMascota(consumo, metaDiaria) {
    if (consumo > metaDiaria) return 'Crisis';
    if (consumo > metaDiaria * 0.7) return 'Alerta';
    return 'Zen';
}

function formatearFechaCorta(fecha = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())} ${pad(fecha.getHours())}:${pad(fecha.getMinutes())}`;
}

// Login simulado: solo entran usuarios existentes (datos iniciales o registrados)
function manejarLoginSimulado(event, alertaEl) {
    event.preventDefault();
    limpiarMensajeFormulario(alertaEl);

    const username = (document.getElementById('inputUser')?.value || '').trim();
    const password = (document.getElementById('inputPass')?.value || '').trim();

    const validacion = validarFormularioLogin(username, password);
    if (!validacion.valido) {
        mostrarMensajeFormulario(alertaEl, validacion.mensaje, 'danger');
        return;
    }

    const estado = obtenerEstadoGota();
    const usuario = estado.usuarios.find(
        (u) => u.username.toLowerCase() === username.toLowerCase()
    );

    if (!usuario) {
        mostrarMensajeFormulario(alertaEl, 'Usuario no encontrado. Crea una cuenta en la sección Registro.', 'danger');
        return;
    }

    if (usuario.password !== password) {
        mostrarMensajeFormulario(alertaEl, 'Contraseña incorrecta.', 'danger');
        return;
    }

    guardarSesionActiva(usuario);
    window.location.href = usuario.url || 'dashboard.html';
}

// Registro simulado de nuevo usuario
function manejarRegistroSimulado(event, alertaEl) {
    event.preventDefault();
    limpiarMensajeFormulario(alertaEl);

    const username = document.getElementById('regUsername')?.value.trim() || '';
    const email = document.getElementById('regEmail')?.value.trim() || '';
    const password = document.getElementById('regPassword')?.value || '';
    const confirmarPassword = document.getElementById('regConfirmPassword')?.value || '';

    const validacion = validarFormularioRegistro({ username, email, password, confirmarPassword });
    if (!validacion.valido) {
        mostrarMensajeFormulario(alertaEl, validacion.mensaje, 'danger');
        return;
    }

    const estado = obtenerEstadoGota();
    const existe = estado.usuarios.some((u) => u.username.toLowerCase() === username.toLowerCase());
    if (existe) {
        mostrarMensajeFormulario(alertaEl, 'Ese nombre de usuario ya existe en los datos simulados.', 'warning');
        return;
    }

    const nuevoId = estado.usuarios.reduce((max, u) => Math.max(max, u.id), 0) + 1;
    const nuevoUsuario = {
        id: nuevoId,
        username,
        email,
        password,
        rol: 'usuario',
        url: 'dashboard.html',
        familiares: 2,
        formularioCompletado: true,
        consumoAcumulado: 0,
        monedas: 50,
        estadoMascota: 'Zen',
        rachaActual: 1,
        mejorRacha: 1,
        peorAhorro: 0,
        mejorAhorro: 0,
        cajaMisteriosa: 1,
        fondoEquipadoId: null,
        fondosDesbloqueadosIds: [1],
        ultimaComidaTimestamp: null
    };

    estado.usuarios.push(nuevoUsuario);
    guardarEstadoGota(estado);
    guardarSesionActiva(nuevoUsuario);

    mostrarMensajeFormulario(alertaEl, 'Cuenta creada con éxito. Redirigiendo al dashboard...', 'success');
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 700);
}

// Reinicia el consumo cuando cambia el día, porque la meta es diaria
function reiniciarConsumoSiEsOtroDia(usuario) {
    const ahora = new Date();
    const hoy = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;

    if (!usuario.fechaConsumo) {
        usuario.fechaConsumo = hoy;
    } else if (usuario.fechaConsumo !== hoy) {
        usuario.consumoAcumulado = 0;
        usuario.estadoMascota = 'Zen';
        usuario.fechaConsumo = hoy;
    }
}

// Registrar consumo de agua en estadísticas
function registrarConsumoSimulado(actividadId) {
    const estado = obtenerEstadoGota();
    const usuario = obtenerUsuarioActual(estado);
    if (!usuario) return { exito: false, mensaje: 'Sesión no encontrada.' };

    const actividad = estado.actividades.find((a) => a.id === actividadId);
    if (!actividad) return { exito: false, mensaje: 'Selecciona una actividad válida.' };

    reiniciarConsumoSiEsOtroDia(usuario);

    const metaDiaria = (usuario.familiares || 1) * 100;
    usuario.consumoAcumulado = Number(usuario.consumoAcumulado || 0) + actividad.litros;
    usuario.monedas = Number(usuario.monedas || 0) + Number(actividad.monedas || 0);
    usuario.estadoMascota = calcularEstadoMascota(usuario.consumoAcumulado, metaDiaria);

    if (usuario.consumoAcumulado > (usuario.peorAhorro || 0)) {
        usuario.peorAhorro = usuario.consumoAcumulado;
    }

    estado.historialConsumo.unshift({
        id: Date.now(),
        usuarioId: usuario.id,
        fecha: formatearFechaCorta(),
        actividad: actividad.nombre,
        litros: actividad.litros
    });

    guardarEstadoGota(estado);

    return {
        exito: true,
        mensaje: `Se registraron ${actividad.litros}L (${actividad.nombre}). Estado actual de Gota: ${usuario.estadoMascota}.`,
        monedasGanadas: actividad.monedas || 0,
        usuario,
        metaDiaria
    };
}

// Renderizar historial con búsqueda y filtro por actividad
function renderizarHistorialConsumo(filtroTexto = '', filtroActividad = 'todas') {
    const cuerpoTabla = document.getElementById('tablaHistorialBody');
    const listaFallback = document.getElementById('listaHistorial');
    const estado = obtenerEstadoGota();
    const usuario = obtenerUsuarioActual(estado);

    if (!usuario) return;

    const texto = filtroTexto.trim().toLowerCase();
    const registrosUsuario = estado.historialConsumo.filter((reg) => {
        const coincideUsuario = reg.usuarioId === usuario.id;
        const coincideTexto = !texto ||
            reg.actividad.toLowerCase().includes(texto) ||
            reg.fecha.toLowerCase().includes(texto) ||
            String(reg.litros).includes(texto);
        const coincideActividad = filtroActividad === 'todas' ||
            reg.actividad.toLowerCase().includes(filtroActividad.toLowerCase());
        return coincideUsuario && coincideTexto && coincideActividad;
    });

    if (cuerpoTabla) {
        cuerpoTabla.innerHTML = '';
        if (registrosUsuario.length === 0) {
            cuerpoTabla.innerHTML = '<tr><td colspan="3" class="text-center py-3">No hay registros que coincidan con el filtro.</td></tr>';
        } else {
            registrosUsuario.forEach((reg) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${reg.fecha}</td>
                    <td>${reg.actividad}</td>
                    <td>${reg.litros} L</td>
                `;
                cuerpoTabla.appendChild(tr);
            });
        }
    }

    if (listaFallback) {
        listaFallback.innerHTML = '';
        if (registrosUsuario.length === 0) {
            listaFallback.innerHTML = '<li class="list-group-item">Sin registros para mostrar.</li>';
        } else {
            registrosUsuario.forEach((reg) => {
                const li = document.createElement('li');
                li.className = 'list-group-item d-flex justify-content-between align-items-center';
                li.innerHTML = `<span><strong>${reg.fecha}</strong> — ${reg.actividad}</span><span class="badge bg-primary rounded-pill">${reg.litros} L</span>`;
                listaFallback.appendChild(li);
            });
        }
    }
}

// Hidratar barra de estado y datos comunes en las vistas
function actualizarInterfazComun() {
    const estado = obtenerEstadoGota();
    const usuario = obtenerUsuarioActual(estado);

    if (usuario) {
        document.querySelectorAll('[data-gota-usuario]').forEach((el) => {
            el.textContent = usuario.username;
        });
        document.querySelectorAll('[data-gota-monedas]').forEach((el) => {
            el.textContent = `${usuario.monedas} monedas`;
        });
        document.querySelectorAll('[data-gota-estado]').forEach((el) => {
            el.textContent = usuario.estadoMascota || 'Zen';
        });
        document.querySelectorAll('[data-gota-consumo]').forEach((el) => {
            el.textContent = `${usuario.consumoAcumulado || 0} L`;
        });
        document.querySelectorAll('[data-gota-meta]').forEach((el) => {
            el.textContent = `${(usuario.familiares || 1) * 100} L`;
        });
    }
}

function reiniciarDemoCompleta() {
    reiniciarEstadoGota();
    sessionStorage.removeItem(CLAVE_SESION_GOTA);
    window.location.href = 'index.html';
}

document.addEventListener('DOMContentLoaded', () => {
    actualizarInterfazComun();
});