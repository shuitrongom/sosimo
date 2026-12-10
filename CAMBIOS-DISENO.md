# Cambios de diseño aprobados · SOSIMO®

Registro de lo que se cambió y por qué. Si el cliente pide cambios, se parte de aquí.

## v2 · Rediseño (aprobado)

| Área | Antes | Ahora | Archivos |
|---|---|---|---|
| Portada | Globo terráqueo con el dispositivo enfrente | **Centro de mando holográfico 3D**: terreno de puntos con onda de radar desde CDMX, ruta luminosa CDMX → Destino, contenedor holográfico con radar, geocercas que se encienden, satélite con enlace de datos. Sin dispositivo. Ilustrativo. | `web/src/scripts/globe.ts`, `web/src/styles/v2.css` |
| Visor 3D | Caja cuadrada, botones y rótulos encimados, algunos productos no flotaban | Sin caja, producto flotando sobre luz, encuadre automático para cualquier producto o `.glb`, controles debajo, rótulos de sensores que no se enciman | `web/src/scripts/stage.ts`, `web/src/components/ProductViewer.astro` |
| Productos | Un producto por visor | Selector con **todos** los productos en la misma pantalla (inicio, ficha y página Productos) | mismos |
| Navegación | Sin forma clara de regresar | "Inicio" en el menú y sección activa subrayada, botón flotante Volver/Inicio/Subir, puntos de sección en la portada, transición suave entre páginas | `web/src/scripts/nav.ts`, `web/src/layouts/Base.astro`, `web/src/components/Header.astro` |
| Preguntas frecuentes | Sección en la página | Eliminada; las responde la mascota. En el pie: "Pregúntale a SOSIMO" | `web/src/pages/index.astro`, `web/src/components/Footer.astro` |
| Mascota | Globito estático | Entra brincando, saluda, escribe "¡Hola! Soy SOSIMO, ¿en qué puedo apoyarte?", da saltitos | `web/src/scripts/chatbot.ts`, `web/src/components/Chatbot.astro` |
| Videos | Máximo 6 | Todos los publicados; la cuadrícula se adapta | `web/src/pages/index.astro` |
| Ambiente | Plano | Fondo de auroras en movimiento, líneas de luz entre secciones, títulos con brillo, tarjetas con luz que sigue al cursor | `web/src/styles/v2.css` |

## Reglas de oro para nuevos cambios
1. Nada inventado: todo sale del PDF del cliente o del panel.
2. Cambiar solo lo que se pide.
3. Mantener lo aprobado arriba salvo petición expresa.
4. Compilar y revisar en escritorio y celular antes de entregar.
5. Costo $0/mes (Cloudflare Pages Free + Sanity Free).
6. Nunca sobrescribir contenido del cliente; respaldar antes de cualquier seed.
