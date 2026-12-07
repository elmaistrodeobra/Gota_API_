const CLAVE_STORAGE_GOTA = 'gota_prototipo_estado_v1';

const DATOS_INICIALES_GOTA = {
    version: 2,
    usuarios: [
        {
            id: 1,
            username: 'gota_demo',
            password: '123',
            rol: 'usuario',
            url: 'dashboard.html',
            familiares: 3,
            formularioCompletado: true,
            consumoAcumulado: 45,
            monedas: 80,
            estadoMascota: 'Zen',
            rachaActual: 3,
            mejorRacha: 5,
            peorAhorro: 85,
            mejorAhorro: 30,
            cajaMisteriosa: 1,
            fondoEquipadoId: null,
            fondosDesbloqueadosIds: [1],
            ultimaComidaTimestamp: null
        },
        {
            id: 2,
            username: 'admin',
            password: 'admin123',
            rol: 'administrador',
            url: 'admin.html',
            familiares: 1,
            formularioCompletado: true,
            consumoAcumulado: 0,
            monedas: 0,
            estadoMascota: 'Zen',
            rachaActual: 0,
            mejorRacha: 0,
            peorAhorro: 0,
            mejorAhorro: 0,
            cajaMisteriosa: 0,
            fondoEquipadoId: null,
            fondosDesbloqueadosIds: [],
            ultimaComidaTimestamp: null
        },
        {
            id: 3,
            username: 'ahorrador_02',
            password: '123',
            rol: 'usuario',
            url: 'dashboard.html',
            familiares: 4,
            formularioCompletado: true,
            consumoAcumulado: 290,
            monedas: 40,
            estadoMascota: 'Alerta',
            rachaActual: 1,
            mejorRacha: 4,
            peorAhorro: 160,
            mejorAhorro: 65,
            cajaMisteriosa: 0,
            fondoEquipadoId: null,
            fondosDesbloqueadosIds: [1],
            ultimaComidaTimestamp: null
        }
    ],
    actividades: [
        { id: 'ducha', nombre: 'Ducha corta', litros: 30, monedas: 10 },
        { id: 'ducha_larga', nombre: 'Ducha larga', litros: 55, monedas: 0 },
        { id: 'lavar_manos', nombre: 'Lavado de manos/dientes', litros: 1, monedas: 10 },
        { id: 'usar_inodoro', nombre: 'Usar inodoro', litros: 15, monedas: 0 },
        { id: 'trapear_hogar', nombre: 'Trapear el hogar', litros: 25, monedas: 0 },
        { id: 'bañar_mascota', nombre: 'Bañar mascota', litros: 25, monedas: 0 }
    ],
    fondos: [
        {
            id: 1,
            nombre: 'Sala Principal',
            archivoImagen: 'img/fondoprincipal.png',
            precio: 0,
            esEspecial: false
        },
        {
            id: 2,
            nombre: 'Fondo Azul',
            archivoImagen: 'img/f_azul.jpg',
            precio: 25,
            esEspecial: false
        },
        {
            id: 3,
            nombre: 'Fondo Morado',
            archivoImagen: 'img/f_morado.jpg',
            precio: 35,
            esEspecial: false
        },
        {
            id: 4,
            nombre: 'Fondo Verde',
            archivoImagen: 'img/f_verde.jpg',
            precio: 40,
            esEspecial: false
        },
        {
            id: 5,
            nombre: 'Fondo Especial',
            archivoImagen: 'img/fondoes.jpg',
            precio: 60,
            esEspecial: true
        }
    ],
    historialConsumo: [
        {
            id: 101,
            usuarioId: 1,
            fecha: '2026-12-03 08:15',
            actividad: 'Ducha corta',
            litros: 30
        },
        {
            id: 102,
            usuarioId: 1,
            fecha: '2026-12-03 13:40',
            actividad: 'Lavado de manos/dientes',
            litros: 15
        },
        {
            id: 103,
            usuarioId: 3,
            fecha: '2026-12-03 09:00',
            actividad: 'Ducha larga',
            litros: 120
        },
        {
            id: 104,
            usuarioId: 3,
            fecha: '2026-12-03 16:20',
            actividad: 'Trapear el hogar',
            litros: 170
        }
    ]
};

// Devuelve el estado guardado. Si no existe, está dañado o es de otra versión, usa los datos iniciales
function obtenerEstadoGota() {
    const guardado = localStorage.getItem(CLAVE_STORAGE_GOTA);
    let estado = null;

    if (guardado) {
        try {
            estado = JSON.parse(guardado);
        } catch (error) {
            console.error('Error al leer datos simulados, restaurando iniciales:', error);
        }
    }

    if (!estado || estado.version !== DATOS_INICIALES_GOTA.version) {
        return reiniciarEstadoGota();
    }

    return estado;
}

function guardarEstadoGota(estado) {
    localStorage.setItem(CLAVE_STORAGE_GOTA, JSON.stringify(estado));
}

function reiniciarEstadoGota() {
    const copiaInicial = JSON.parse(JSON.stringify(DATOS_INICIALES_GOTA));
    localStorage.setItem(CLAVE_STORAGE_GOTA, JSON.stringify(copiaInicial));
    return copiaInicial;
}