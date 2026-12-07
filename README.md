# LIMD — Plataforma web (React + Vite)

Front del Laboratorio Interactivo de Matemáticas Discretas. Se conecta a la API `limd-backend`
(FastAPI + PostgreSQL): el inicio de sesión, los datos académicos, las prácticas, los intentos, los
eventos y las métricas vienen de la API, y **la calificación de los retos la hace el servidor**.

## Requisitos

- Node.js 20 o superior y npm.
- API `limd-backend` disponible: en producción se usa la desplegada en Railway, o bien una local (ver README del backend).

## Ejecutar en desarrollo

```bash
cp .env.example .env      # ya apunta al back en Railway (producción)
npm install
npm run dev               # abre la dirección que indique Vite (normalmente http://localhost:5173)
```

> **Backend (Railway, producción):** `VITE_API_URL=https://glistening-spontaneity-production-1376ffe2.up.railway.app` (rutas en raíz, **sin** prefijo `/api`).
> **Backend local:** cambia en `.env` a `VITE_API_URL=http://localhost:8000`.
> Nota: el prefijo `/api` solo lo usa el Nginx del despliegue completo con Docker (`docker-compose.full.yml`), no el backend expuesto directo en Railway.

## Primer acceso y datos

La aplicación **no trae datos precargados**: con la base recién creada solo existe el administrador que
definiste en `ADMIN_EMAIL` / `ADMIN_PASSWORD` del backend. Desde ahí se registran docentes, estudiantes,
asignaturas, periodos, grupos y prácticas.

Para desarrollo y para la prueba e2e, el backend puede cargar cuentas de ejemplo con
`python -m app.init_db --demo` (docente y estudiante, contraseña `Limd2026!`). No lo uses en la versión entregada.

Los laboratorios traen un ejemplo en exploración libre; dentro de una práctica calificada empiezan vacíos.

## Pantallas

| Rol | Qué puede hacer |
|---|---|
| Inicio de sesión | Login contra la API (JWT en `sessionStorage`). Muestra el bloqueo temporal tras varios fallos. |
| Administrador | Cuentas (alta, edición, contraseña, baja y reactivación), asignaturas, periodos y grupos, métricas por periodo y criterio de aprobación. |
| Docente | Sus grupos y estudiantes, crear y asignar prácticas de cualquiera de los 9 laboratorios, resultados, intentos, métricas por periodo y detalle por estudiante (tiempo, interacciones y actividad reciente). |
| Estudiante | Prácticas asignadas, resolver retos en los laboratorios, calificaciones y avance personal. |

## Laboratorios y retos

Los 9 laboratorios funcionan como herramientas libres y como prácticas calificadas:

| # | Laboratorio | Qué se practica en el reto |
|---|---|---|
| 01 | Lógica proposicional | Escribir una expresión equivalente sin cierto operador |
| 02 | Teoría de conjuntos | Definir A y B con cardinalidades e intersecciones dadas |
| 03 | Relaciones | Construir relaciones con propiedades (equivalencia, orden parcial, …) |
| 04 | Funciones | Definir funciones inyectivas, sobreyectivas o biyectivas |
| 05 | Grafos | Construir árboles, ciclos, grafos de Euler o con un camino mínimo dado |
| 06 | Árboles | Elegir un orden de inserción en un ABB (altura, preorden) |
| 07 | Conteo | Decidir entre permutación y combinación y fijar n y r |
| 08 | Recurrencias | Configurar una recurrencia que genere una sucesión dada |
| 09 | Álgebra booleana | Tautologías, contradicciones, función mayoría y simplificación |

El catálogo completo (34 retos) está en `limd-backend/docs/RETOS.md`.

### Visualizaciones de los laboratorios

- **Grafos** (`features/labs/graphs/`): lienzo SVG con vértices arrastrables, aristas con flechas (dirigidos), pesos y
  curvas para aristas de ida y vuelta. Se edita con las herramientas *Mover*, *Agregar vértice*, *Agregar arista* y
  *Eliminar*; cada cambio se escribe en el texto de vértices y aristas, que sigue siendo la respuesta que se guarda y califica.
  Resalta el recorrido BFS/DFS paso a paso (número de visita y árbol del recorrido) y las rutas mínimas de Dijkstra (costo en cada vértice y ruta al destino elegido).
- **Álgebra booleana** (`features/labs/boolean/`): circuito de compuertas AND, OR, NOT y XNOR de la expresión y de su suma de
  productos simplificada. Las entradas se pueden cambiar y el valor se propaga por los cables (verde = 1). Cada fila se verifica contra la tabla de verdad.
- **Recurrencias** (`features/labs/recurrences/`): gráfica de líneas o barras con ejes, escala lineal o logarítmica y valor al pasar el cursor.

Los eventos nuevos (`agregar_vertice`, `agregar_arista`, `modo_recorrido`, `ver_ruta`, `circuito_entrada`, `ver_circuito`,
`tipo_grafica`, `escala`, …) viajan como eventos `operacion` y cuentan en las métricas de interacción.

### Cómo funciona una práctica

1. **Inicio.** El estudiante pulsa «Comenzar práctica». La API crea el intento y le asigna un reto (`/attempts/start`).
2. **Trabajo en el laboratorio.** Lo que el estudiante escribe se guarda como *respuesta* (`onState` de cada laboratorio).
3. **Comprobar.** Envía la respuesta a `/attempts/{id}/check`. El servidor dice si es correcta y cuenta los errores.
4. **Enviar resultado.** Manda la respuesta a `/attempts/{id}/submit`. El servidor la califica, guarda el puntaje y la evidencia, y la web muestra el resultado.
5. **Eventos.** Los eventos de interacción (`sesion_inicio`, `operacion`, `ejecucion`, `error`, `sesion_fin`) se juntan y se mandan en lote a `/events/batch` cada 4 segundos, y también antes de enviar o cerrar sesión. Los 9 laboratorios los generan; con una práctica en curso van ligados al intento, y en exploración libre (sin práctica) se registran sin intento, de modo que el tiempo y la actividad cuentan en ambos casos.

El navegador ya no calcula ningún puntaje.

## Prueba de integración (web + API + base de datos)

`e2e/test_e2e.py` abre un navegador real. El docente asigna una práctica con un reto de cada
laboratorio, y el estudiante la resuelve en la interfaz. Al final la prueba revisa los intentos,
las métricas y los eventos guardados en el servidor.

```bash
pip install pytest pytest-playwright && playwright install chromium
# con la API (datos demo) y el front corriendo:
LIMD_WEB=http://localhost:5173 LIMD_API=http://localhost:8000 pytest e2e -q
# contra el despliegue con Nginx:
LIMD_WEB=http://localhost:8080 LIMD_API=http://localhost:8080/api pytest e2e -q
```

## Despliegue

`Dockerfile` compila el front y lo sirve con Nginx (`nginx.conf`), que además reenvía `/api` a la API.
El despliegue completo (base + API + web) se levanta desde `limd-backend` con
`docker compose -f docker-compose.full.yml up -d --build`. Ver el README del backend.

## Estructura

El código está organizado **por funcionalidad** (`features/`), no por tipo de archivo. Cada funcionalidad
agrupa sus páginas, su acceso a la API y su lógica; lo que usan varias va en `shared/`.

```text
src/
├── main.jsx                      Punto de entrada
├── app/                          Armazón de la aplicación
│   ├── App.jsx                   Login o espacio de trabajo, según haya sesión
│   ├── Workspace.jsx             Menú + pantalla del rol (admin / docente / estudiante) + avisos
│   ├── AppShell.jsx              Menú lateral y barra superior
│   └── areas.js                  Qué menú, página inicial y pantalla tiene cada rol
├── config/
│   └── constants.js              Roles, nombres de los 9 laboratorios, "Todos los grupos"
├── shared/                       Lo que usan varias funcionalidades
│   ├── api/client.js             Cliente HTTP (token, errores, VITE_API_URL)
│   ├── events/eventQueue.js      Cola de eventos → /events/batch cada 4 s
│   ├── hooks/                    useForm, useToast
│   ├── ui/                       Modal, Toast, PageHeader, PanelHead, MetricCard, SearchBox, Alert
│   └── utils/format.js           Fechas e iniciales
├── features/
│   ├── auth/                     LoginScreen, useAuth
│   ├── admin/                    Cuentas (alta, edición, contraseña, baja y reactivación), directorio,
│   │                             configuración general (AdminArea + pages/ + components/)
│   ├── academic/                 Asignaturas, periodos y grupos (módulo independiente)
│   ├── teacher/                  Resumen, estudiantes, prácticas, resultados
│   ├── student/                  Resumen, prácticas, laboratorios, resultados, avance
│   ├── practice-session/         Práctica en curso (intento, comprobar, enviar) y telemetría de exploración libre
│   ├── period-metrics/           Métricas agregadas por periodo (las usan administrador y docente)
│   └── labs/                     Los 9 laboratorios (ver abajo)
└── styles/base.css               Estilos globales y componentes compartidos
```

Cada área (`admin/`, `teacher/`, `student/`) sigue el mismo patrón:

| Archivo | Responsabilidad |
|---|---|
| `XxxArea.jsx` | Elige la página según la opción del menú |
| `nav.js` | Opciones del menú lateral del rol |
| `xxxApi.js` | Rutas del backend (único lugar que las conoce) |
| `xxxModel.js` | Transformaciones y cálculos puros, sin React ni red |
| `useXxxData.js` | Estado y acciones que consumen las páginas |
| `pages/`, `components/` | Pantallas y piezas de interfaz |
| `xxx.css` | Estilos de esa funcionalidad |

### Laboratorios

```text
features/labs/
├── registry.js                   Catálogo: clave de la API, icono, descripción y componente
├── LabCatalog.jsx                Cuadrícula de laboratorios
├── components/                   LabHeader, LabHelp (cabecera y ayuda comunes)
├── shared/                       logicEngine.js (parser de lógica), LogicTree, parsing.js
└── logic/ sets/ relations/ functions/ graphs/ trees/ counting/ recurrences/ boolean/
```

Cada laboratorio recibe `{ onBack, session }`. Si `session` existe (práctica calificada), el laboratorio
guarda su respuesta con `session.onState(...)` y registra eventos con `session.onEvent('operacion' | 'ejecucion' | 'error', { op, ... })`.
`session` existe tanto en una práctica como en exploración libre; el laboratorio no necesita distinguirlos.

**Agregar un laboratorio nuevo:** crear su carpeta con el componente y registrarlo en `registry.js`
(y añadir su clave en `config/constants.js`). No hay que tocar nada más.

## Otros archivos

| Archivo | Contenido |
|---|---|
| `nginx.conf`, `Dockerfile` | Despliegue |
| `e2e/` | Prueba de integración con navegador |
| `.prettierrc` | Formato del código (sin punto y coma, comillas simples) |
