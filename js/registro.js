// Lógica del registro de cuenta
document.addEventListener('DOMContentLoaded', () => {
    const videoFondo = document.querySelector('.gota-video-fondo');
    if (videoFondo) {
        videoFondo.play().catch(() => {});
    }

    const sesion = obtenerSesionActiva();
    if (sesion && sesion.url) {
        window.location.href = sesion.url;
        return;
    }

    const formRegistro = document.getElementById('formRegistro');
    const alertaRegistro = document.getElementById('alertaRegistro');
    if (formRegistro) {
        formRegistro.addEventListener('submit', (e) => manejarRegistroSimulado(e, alertaRegistro));
    }
});
