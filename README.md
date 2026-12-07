# Gota_API_
# Gota 💧 — Prototipo web para ahorrar agua

Prototipo front-end navegable y responsivo, desarrollado para la materia de **Aplicaciones Web** (Universidad Tecnológica de León, Ingeniería en Tecnologías de la Información e Innovación Digital). No usa backend: todo el contenido dinámico se simula en el navegador.

**Prototipo en ejecución:** [PEGAR AQUÍ EL ENLACE DE GITHUB PAGES / NETLIFY]

## Descripción del proyecto

Gota ayuda a crear el hábito de ahorrar agua en casa. Cada usuario tiene una mascota virtual, un ajolote llamado **Gota**, cuyo estado depende de cuánta agua se consume al día:

- **Zen:** el consumo está hasta el 70 % de la meta diaria.
- **Alerta:** ya se usó más del 70 % de la meta diaria.
- **Crisis:** se superó la meta diaria.

La meta diaria es de 100 L por cada persona del hogar. El usuario registra sus actividades con agua (ducha, lavado de manos, etc.), gana monedas por buenos hábitos, cuida a Gota (bañarla y alimentarla) y usa las monedas para comprar fondos para su escena. Un administrador puede ver qué usuarios ahorran mejor y peor.

## Integrantes y roles

| Integrante | Rol |
|---|---|
| Rangel Sánchez Abraham Oswaldo | Desarrollador Front-End y pruebas |
| Rodríguez González Dulce Karol | Gestora de base de datos y documentación |
| Ramírez Aguilar Ángel Ulises | Desarrollador Back-End y lógica general |
| López González Samantha Abigail | Diseñadora gráfica |

## Tecnologías

- HTML5, CSS3 (variables `:root` en `css/styles.css`) y JavaScript (ES6)
- Bootstrap 5.3.3 (CDN)
- SweetAlert2 (CDN) para las ventanas de aviso
- `<model-viewer>` para mostrar a Gota en 3D (modelo `.glb`)
- API de Wallhaven para los fondos submarinos del inventario
- Git y GitHub
- Sin backend ni base de datos: los datos son simulados (`js/datos.js`) y se guardan en el navegador (`localStorage` y `sessionStorage`)

## Vistas del prototipo

| Vista | Qué hace |
|---|---|
| `index.html` | Acceso: login simulado con validación. Redirige al dashboard (usuario) o al panel (administrador). |
| `registro.html` | Crear una cuenta con validación de los campos. |
| `dashboard.html` | Escena principal: Gota en 3D, racha semanal, monedas, estado y consumo. Gota "piensa" frases según su estado. |
| `estadisticas.html` | "Tareas": registrar el consumo de agua por actividad e historial con búsqueda y filtro. |
| `bano.html` | Bañar a Gota con un temporizador (máximo 5 min, 8 L por minuto). Guarda el consumo. |
| `cocina.html` | Alimentar a Gota: gana 5 monedas y debe esperar 2 horas para volver a comer. |
| `inventario.html` | "Armario": catálogo de fondos, comprar con monedas y equipar. |
| `admin.html` | Panel de administradores: usuarios con mejor y peor ahorro y lista con búsqueda. |


## Instrucciones de ejecución

1. Clona el repositorio o descarga el ZIP del proyecto y descomprímelo.
2. Abre la carpeta en **Visual Studio Code** e instala la extensión **Live Server**.
3. Haz clic derecho en `index.html` → **Open with Live Server**.
4. Inicia sesión con una de las credenciales de demostración.

> Importante: no abras los HTML con doble clic. Gota en 3D necesita un servidor local para cargar su modelo. Sirve cualquier servidor local, por ejemplo `python -m http.server 8000`.

Se necesita conexión a internet para cargar Bootstrap, SweetAlert2 y los fondos de Wallhaven.

## Credenciales de demostración

| Rol | Usuario | Contraseña |
|---|---|---|
| Usuario | `gota_demo` | `123` |
| Usuario | `ahorrador_02` | `123` |
| Administrador | `admin` | `admin123` |

También se puede crear una cuenta nueva desde `registro.html`. No se usan datos personales ni contraseñas reales.

Para volver los datos a su estado inicial, abre la consola del navegador (F12) y ejecuta `reiniciarDemoCompleta()`.

## Nota sobre la API de Wallhaven

El catálogo de fondos del inventario se pide a la API de Wallhaven a través de un proxy público (allorigins). Si el proxy no responde en 8 segundos, se muestran fondos de respaldo guardados en el código, por lo que el prototipo funciona aunque esa conexión falle.

## Matriz de trazabilidad

| Requerimiento | Vista (archivo) | Componentes Bootstrap / JavaScript | Evidencia de verificación |
|---|---|---|---|
| RF-01 Registrar usuarios | `registro.html` | Formulario Bootstrap, alertas; validación en `js/validaciones.js` | Mensaje de error si falta un dato, el correo es inválido o las contraseñas no coinciden; alerta de éxito y paso al dashboard |
| RF-02 Iniciar sesión | `index.html` → `dashboard.html` / `admin.html` | Formulario, validación y redirección simulada (`js/main.js`) | La credencial de demostración entra; una incorrecta muestra error |
| RF-03 Ver el estado de la mascota | `dashboard.html` | `<model-viewer>`, racha semanal, barra de monedas, estado y consumo | El estado (Zen, Alerta, Crisis) cambia según el consumo del día |
| RF-04 Registrar consumo de agua | `estadisticas.html` | Formulario con lista desplegable, SweetAlert2, actividades de `js/datos.js` | Aviso de éxito; sube el consumo y puede cambiar el estado |
| RF-05 Consultar historial de consumo | `estadisticas.html` | Buscador y filtro por actividad (`js/estadisticas.js`) | La lista se actualiza al escribir o filtrar |
| RF-06 Bañar a la mascota | `bano.html` | Temporizador de 5 min y SweetAlert2 | Al detener se muestran los litros gastados y queda en el historial |
| RF-07 Alimentar a la mascota | `cocina.html` | Carrusel de platillos y contador de espera de 2 h | Suma 5 monedas y bloquea otra comida durante 2 horas |
| RF-08 Comprar y equipar fondos | `inventario.html` | Navbar, badges y alertas de Bootstrap, carrusel y API de Wallhaven | Descuenta monedas y el fondo equipado aparece en el dashboard |
| RF-09 Administrar usuarios | `admin.html` | Tabla responsiva, buscador y protección de ruta por rol | Muestra mejor y peor ahorro; el buscador filtra la lista |
| RF-10 Cerrar sesión | `dashboard.html`, `bano.html`, `cocina.html`, `estadisticas.html` | Modal de confirmación de Bootstrap | Regresa a `index.html` |
| RNF-01 Responsividad | Todas las vistas | Rejilla y breakpoints de Bootstrap, media queries propias | Capturas a 360, 768 y 1366 px (carpeta `docs/`) |
| RNF-02 Datos simulados | Todas las vistas | `js/datos.js`, `localStorage` y `sessionStorage` | Los cambios se conservan al recargar la página |

## Declaración de uso de IA

Se utilizó el asistente de IA **Claude (Anthropic)** como apoyo para el desarrollo del código