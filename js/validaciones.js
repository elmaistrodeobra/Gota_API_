// js/validaciones.js - Validaciones en el cliente para formularios de Gota

function mostrarMensajeFormulario(contenedor, texto, tipo = 'danger') {
    if (!contenedor) return;
    contenedor.className = `alert alert-${tipo} mt-3 mb-0`;
    contenedor.textContent = texto;
    contenedor.classList.remove('d-none');
}

function limpiarMensajeFormulario(contenedor) {
    if (!contenedor) return;
    contenedor.textContent = '';
    contenedor.classList.add('d-none');
}

function esTextoValido(valor, minLongitud = 1) {
    return typeof valor === 'string' && valor.trim().length >= minLongitud;
}

function esCorreoValido(correo) {
    const patronCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return patronCorreo.test(String(correo || '').trim());
}

function validarFormularioLogin(username, password) {
    if (!esTextoValido(username, 3)) {
        return {
            valido: false,
            mensaje: 'Ingresa un nombre de usuario de al menos 3 caracteres.'
        };
    }

    if (!esTextoValido(password, 3)) {
        return {
            valido: false,
            mensaje: 'La contraseña debe tener al menos 3 caracteres.'
        };
    }

    return { valido: true, mensaje: '' };
}

function validarFormularioRegistro({ username, email, password, confirmarPassword }) {
    if (!esTextoValido(username, 3)) {
        return {
            valido: false,
            mensaje: 'El nombre de usuario es obligatorio (mínimo 3 caracteres).'
        };
    }

    if (!esCorreoValido(email)) {
        return {
            valido: false,
            mensaje: 'Ingresa un correo electrónico con formato válido (ej. usuario@dominio.com).'
        };
    }

    if (!esTextoValido(password, 6)) {
        return {
            valido: false,
            mensaje: 'La contraseña debe tener al menos 6 caracteres.'
        };
    }

    if (password !== confirmarPassword) {
        return {
            valido: false,
            mensaje: 'Las contraseñas no coinciden. Verifica ambos campos.'
        };
    }

    return { valido: true, mensaje: '' };
}

function validarCambioPassword({ actual, nueva, confirmar }) {
    if (!esTextoValido(actual, 3)) {
        return {
            valido: false,
            mensaje: 'Ingresa tu contraseña actual.'
        };
    }

    if (!esTextoValido(nueva, 6)) {
        return {
            valido: false,
            mensaje: 'La nueva contraseña debe tener al menos 6 caracteres.'
        };
    }

    if (nueva !== confirmar) {
        return {
            valido: false,
            mensaje: 'La nueva contraseña y su confirmación no coinciden.'
        };
    }

    return { valido: true, mensaje: '' };
}

function validarFormularioHabitos({ personas, jardin, plantas, tiempoDucha }) {
    const numPersonas = Number(personas);
    if (String(personas ?? '').trim() === '' || !Number.isInteger(numPersonas) || numPersonas < 1 || numPersonas > 20) {
        return {
            valido: false,
            mensaje: 'Indica un número válido de personas en casa (entre 1 y 20).'
        };
    }

    if (!esTextoValido(jardin)) {
        return {
            valido: false,
            mensaje: 'Selecciona si tienes jardín o plantas en casa.'
        };
    }

    if (jardin === 'si') {
        if (String(plantas ?? '').trim() === '') {
            return {
                valido: false,
                mensaje: 'Indica la cantidad de plantas (0 o más).'
            };
        }
        const numPlantas = Number(plantas);
        if (!Number.isInteger(numPlantas) || numPlantas < 0) {
            return {
                valido: false,
                mensaje: 'Indica una cantidad válida de plantas (0 o más).'
            };
        }
    }

    if (!esTextoValido(tiempoDucha)) {
        return {
            valido: false,
            mensaje: 'Selecciona tu tiempo promedio de ducha.'
        };
    }

    return { valido: true, mensaje: '' };
}