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

    const formLogin = document.getElementById('formLogin');
    const alertaLogin = document.getElementById('alertaLogin');
    if (formLogin) {
        formLogin.addEventListener('submit', (e) => manejarLoginSimulado(e, alertaLogin));
    }
});
