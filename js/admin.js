// Rellena una tarjeta (mejor o peor ahorro) con los datos del usuario
function llenarTarjetaUsuario(sufijo, usuario) {
    document.getElementById('nombre' + sufijo).textContent = usuario ? usuario.username : 'Sin registros';
    document.getElementById('litros' + sufijo).textContent = usuario ? (usuario.consumoAcumulado || 0) : 0;
    document.getElementById('racha' + sufijo).textContent = usuario ? (usuario.rachaActual || 0) : 0;
}

// Simula el servidor: mejor ahorro = menos litros consumidos, peor ahorro = más litros consumidos
function renderizarResumenAdmin() {
    const estado = obtenerEstadoGota();
    const usuarios = estado.usuarios.filter((u) => u.rol !== 'administrador');

    const ordenados = usuarios.slice().sort(
        (a, b) => Number(a.consumoAcumulado || 0) - Number(b.consumoAcumulado || 0)
    );

    llenarTarjetaUsuario('Mejor', ordenados[0]);
    llenarTarjetaUsuario('Peor', ordenados[ordenados.length - 1]);
}

// Lista de usuarios con búsqueda por nombre (datos de js/datos.js)
function renderizarListaUsuarios(filtroTexto = '') {
    const cuerpo = document.getElementById('cuerpoUsuarios');
    const texto = filtroTexto.trim().toLowerCase();
    const estado = obtenerEstadoGota();

    const usuarios = estado.usuarios
        .filter((u) => u.rol !== 'administrador')
        .filter((u) => !texto || u.username.toLowerCase().includes(texto));

    cuerpo.innerHTML = '';

    if (usuarios.length === 0) {
        cuerpo.innerHTML = '<tr><td colspan="4" class="text-center py-3">No hay usuarios que coincidan con la búsqueda.</td></tr>';
        return;
    }

    usuarios.forEach((u) => {
        const tr = document.createElement('tr');
        const celdas = [
            u.username,
            `${u.consumoAcumulado || 0} L`,
            `${u.rachaActual || 0} días`,
            u.estadoMascota || 'Zen'
        ];

        celdas.forEach((valor) => {
            const td = document.createElement('td');
            td.textContent = valor;
            tr.appendChild(td);
        });

        cuerpo.appendChild(tr);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const sesion = protegerRuta('administrador');
    if (!sesion) return;

    const videoFondo = document.querySelector('.video-background');
    if (videoFondo) {
        videoFondo.play().catch(() => {});
    }

    renderizarResumenAdmin();
    renderizarListaUsuarios();
    document.getElementById('buscarUsuario').addEventListener('input', (e) => renderizarListaUsuarios(e.target.value));
});
