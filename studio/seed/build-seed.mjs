// Genera seed/seed.ndjson con el contenido inicial tomado de las presentaciones en PDF de SOSIMO®.
// Uso:  npm run seed      (genera el archivo y lo importa a Sanity)
import { writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'

let n = 0
const k = () => `k${(++n).toString(36)}`
const withKeys = (arr) => arr.map((o) => (typeof o === 'string' ? o : { _key: k(), ...o }))
const card = (icon, title, text, tag) => ({ _type: 'iconCard', icon, title, text, ...(tag ? { tag } : {}) })
const spec = (label, value) => ({ _type: 'spec', label, value })
const benefit = (title, text) => ({ _type: 'benefit', title, text })
const hs = (label, detail, x, y, side = 'front') => ({ _type: 'hotspot', label, detail, x, y, side })
// Fotos tomadas del PDF oficial (seed/img). Sanity las sube al importar.
const imgDir = join(dirname(fileURLToPath(import.meta.url)), 'img')
const photos = (...list) =>
  withKeys(list.map(([file, alt]) => ({ _type: 'image', _sanityAsset: `image@${pathToFileURL(join(imgDir, file)).href}`, alt })))

const docs = []

// ───────────────────────── DATOS DEL SITIO
docs.push({
  _id: 'siteSettings',
  _type: 'siteSettings',
  companyName: 'SOSIMO®',
  tagline: 'Monitoreo inteligente · Visibilidad y control en cada trayecto',
  siteUrl: 'https://www.sosimosm.com',
  announcementEnabled: false,
  footerText: 'SOSIMO® · Monitoreo inteligente · Seguridad y control en cada envío. Distribuidor autorizado CARGOVIU®.',
  generalEmail: 'info@sosimosm.com',
  mainWhatsapp: '525538885928',
  contacts: withKeys([
    { _type: 'contactPerson', name: 'Víctor Luna', email: 'Victor.lunaont@sosimosm.com', phone: '55 3888 5928', whatsapp: '525538885928' },
    { _type: 'contactPerson', name: 'Mario Plata', email: 'mario.plata@sosimosm.com', phone: '55 6963 8950', whatsapp: '525569638950' },
  ]),
  chatbotEnabled: true,
  chatbotName: 'Asistente SOSIMO®',
  chatbotTeaser: '¡Hola! Soy SOSIMO, ¿en qué puedo apoyarte?',
  chatbotWelcome:
    'Hola, soy el asistente de SOSIMO®. Pregúntame sobre nuestros dispositivos, industrias o cómo agendar una Discovery Session.',
  chatbotFallback:
    'No tengo una respuesta exacta para eso, pero un asesor puede ayudarte de inmediato por WhatsApp.',
  seo: {
    defaultTitle: 'SOSIMO® | Monitoreo inteligente y trazabilidad de carga en México',
    defaultDescription:
      'Distribuidor autorizado CARGOVIU®. Trazabilidad satelital y monitoreo multiparámetro en tiempo real para activos y operaciones logísticas de alto valor.',
  },
})

// ───────────────────────── PÁGINA DE INICIO
docs.push({
  _id: 'homePage',
  _type: 'homePage',
  heroKicker: 'Distribuidor autorizado CARGOVIU®',
  heroTitleBefore: 'Seguridad y control',
  heroTitleHighlight: 'en cada envío.',
  heroSubtitle:
    'Trazabilidad satelital y monitoreo multiparámetro en tiempo real para activos y operaciones logísticas de alto valor.',
  heroPrimaryCta: { _type: 'cta', label: 'Agenda una Discovery Session', link: '#contacto' },
  heroSecondaryCta: { _type: 'cta', label: 'Ver productos', link: '/productos' },
  heroVideoLabel: 'Ver video',
  heroTags: ['Ubicación', 'Temperatura', 'Humedad', 'Luminosidad', 'Impacto', 'Anti-jammer'],
  heroChips: withKeys([
    { _type: 'heroChip', label: 'Temperatura', value: '+4.2 °C' },
    { _type: 'heroChip', label: 'Humedad relativa', value: '65 % HR' },
    { _type: 'heroChip', label: 'Posición', value: 'GPS activo' },
    { _type: 'heroChip', label: 'Alerta inmediata', value: 'Apertura detectada', alert: true },
  ]),

  aboutLabel: 'Conoce SOSIMO',
  aboutTitle: 'Visibilidad total de tus productos y operaciones logísticas',
  aboutText:
    'SOSIMO® es una solución integral de trazabilidad y monitoreo inteligente de productos y activos en tiempo real, que brinda reportes y alertas configurables en nuestra plataforma de acuerdo con la necesidad de cada cliente.',
  aboutQuote: 'Conozca en todo momento la ubicación y las condiciones de sus valiosos envíos.',
  valueCards: withKeys([
    card('📦', 'Sus productos', 'Nuestra plataforma de monitoreo especializada y configurable entrega información precisa de cada envío.', 'Nuestra prioridad'),
    card('🛰️', 'Seguridad y control', 'Ubicación, alertas y condiciones de la carga en cada trayecto de su ruta.', 'En cada trayecto de su ruta'),
    card('📈', 'Información precisa', 'Datos de ubicación y estado de sus envíos en todo momento.', 'Ubicación y estado en vivo'),
  ]),

  viewerLabel: 'El dispositivo',
  viewerTitle: 'Conoce el equipo. Gíralo con tu dedo.',
  viewerText:
    'Arrastra en cualquier dirección para ver el dispositivo desde todos los ángulos. Activa «Sensores» para ver qué mide cada punto.',
  featuredProduct: { _type: 'reference', _ref: 'product-dispositivo-iot' },

  capsTitle: 'Seis capacidades, un solo dispositivo.',
  capsText:
    'Posicionamiento inteligente diseñado para el transporte de activos y carga. Se adhiere al pallet, bulto o contenedor y transmite a la nube de forma constante.',
  capabilities: withKeys([
    card('📍', 'Ubicación', 'Localización basada en LBS, WiFi, Bluetooth y GPS opcional. Alertas de desvíos de rutas y seguimiento en tiempo real con tiempos configurables.'),
    card('💡', 'Luminosidad', 'Detección de luminosidad para apertura no autorizada de puerta o contenedor. Monitoreo activo de seguridad del compartimiento.'),
    card('🛡️', 'Jammer', 'Capacidad de alertamiento inmediato cuando existe presencia de un jammer o inhibidor de señal activo durante el viaje.'),
    card('🌡️', 'Temperatura', 'Rango de medición de -18 °C a +50 °C. Monitoreo continuo de cadena de frío y emisión de alertas automáticas por umbrales predefinidos.'),
    card('💧', 'Humedad', 'Medición porcentual (0 – 100 %). Monitoreo ambiental estricto y seguimiento de cumplimiento normativo en carga crítica.'),
    card('📈', 'Impacto', 'Detección de movimientos bruscos anómalos con acelerómetro de 3 ejes. Monitoreo de calidad y evidencias en la manipulación.'),
  ]),

  stepsLabel: 'Funcionamiento y operación',
  stepsTitle: 'Tres pasos. Visibilidad total.',
  steps: withKeys([
    card('📦', 'Coloca el dispositivo', 'Se adhiere directamente al pallet, bulto o contenedor del embarque antes de salir del almacén o fábrica.', 'Instalación ágil sin herramientas'),
    card('📡', 'Captura datos críticos', 'Transmisión constante a la nube: temperatura, humedad relativa, coordenadas geográficas, golpes y apertura de luz.', 'Visibilidad · Evidencia digital'),
    card('🔔', 'Alertas + dashboard', 'Centro de mando para actuar a tiempo ante desviaciones de ruta o anomalías de cadena de frío y generar reportes ejecutivos.', 'Alertas · Acciones preventivas'),
  ]),

  portfolioLabel: 'Portafolio integral',
  portfolioTitle: 'Nuestra oferta de servicio',
  portfolio: withKeys([
    card('📡', 'Dispositivos IoT', 'Dispositivo de posicionamiento inteligente especialmente diseñado para la gestión del transporte de activos y carga.', 'Hardware multisensor'),
    card('🤖', 'Agente AI CARGOVIU®', 'Inteligencia impulsada por IA que visualiza consultas en la nube y convierte datos logísticos en información accionable.', 'Analítica inteligente'),
    card('☁️', 'Nube empresarial', 'Datos recopilados para su consulta, administración y reportes de cada dispositivo en una cuenta individual por cliente.', 'Seguridad y reportes'),
    card('🎧', 'Soporte y capacitación', 'Centro de ayuda con personal dedicado para soporte técnico, configuración individual por cliente y asistencia en alertas.', 'Asistencia dedicada'),
  ]),

  platformLabel: 'Página web y app',
  platformTitle: 'Toda tu operación en una sola pantalla.',
  platformText:
    'Personaliza y administra tu operación logística. Crea automatizaciones y obtén reportes configurables mediante nuestra plataforma web, app (iOS y Android), WebApp y Agente de IA. Recibe todas tus notificaciones en un solo lugar.',
  platformFeatures: withKeys([
    card('📦', 'Gestiona tus activos', 'Administra todos tus dispositivos y activos desde la plataforma web.'),
    card('📍', 'Mantén la ubicación de tus activos', 'Conoce en todo momento la ubicación y el estado de tus activos.'),
    card('🛡️', 'Crea geocercas', 'Mantén en un solo lugar tus activos.'),
    card('📈', 'Genera tus reportes', 'Reportes de temperatura y humedad configurables.'),
    card('🔔', 'Una app para cuidar tus activos', 'App CargoVIU (iOS y Android) para recibir alertas y todas tus notificaciones en un solo lugar.'),
    card('🤖', 'Agente de IA', 'Inteligencia impulsada por IA que visualiza consultas en la nube y convierte datos logísticos en información accionable.'),
  ]),
  platformMetrics: withKeys([
    spec('Batería', '51 %'),
    spec('Temperatura', '22.3 °C'),
    spec('Humedad', '21.6 %'),
    spec('Luz', '440 lux'),
    spec('Aceleración', '1036.88 mg'),
  ]),

  productsTitle: 'Productos para cada necesidad',
  productsText:
    'Desde el dispositivo multisensor para carga de alto valor hasta etiquetas adhesivas y rastreadores Bluetooth.',
  industriesTitle: 'Una solución, seis industrias.',
  industriesText: 'Casos de uso donde la visibilidad en tiempo real reduce pérdidas, mermas y reclamos.',
  videosTitle: 'Míralo en acción.',
  videosText: 'Instrucciones de uso, catálogo de soluciones y recorrido por la plataforma web y la app.',
  faqTitle: 'Preguntas frecuentes',

  statsTitle: 'Resultados que se miden.',
  stats: withKeys([
    { _type: 'stat', value: 95, suffix: '%', label: 'Reducción de excursiones de temperatura' },
    { _type: 'stat', value: 92, suffix: '%', label: 'Disminución de incidentes de robo' },
    { _type: 'stat', value: 340, suffix: '%', label: 'ROI estimado en 18 meses' },
  ]),
  statsNote: 'Cifras estimadas, tomadas de la presentación comercial de SOSIMO® para cadena de frío farmacéutica.',

  ctaKicker: 'Empieza con nosotros',
  ctaTitle: 'Agenda una Discovery Session',
  ctaText: 'Descubre cómo SOSIMO® te ayuda a tener visibilidad total, evitar mermas y garantizar la seguridad de tus cargas.',
})

// ───────────────────────── PRODUCTOS
const product = (id, o) => docs.push({ _id: `product-${id}`, _type: 'product', slug: { _type: 'slug', current: id }, featured: true, ...o })

product('dispositivo-iot', {
  name: 'Dispositivo IoT multisensor CARGOVIU®',
  category: 'tracker',
  tagline: 'Hardware multisensor para transporte de activos y carga',
  description:
    'Dispositivo de posicionamiento inteligente especialmente diseñado para la gestión del transporte de activos y carga.\n\nSe adhiere directamente al pallet, bulto o contenedor del embarque antes de salir del almacén o fábrica y transmite de forma constante a la nube: temperatura, humedad relativa, coordenadas geográficas, golpes y apertura de luz.',
  highlights: [
    'Ubicación con LBS, WiFi, Bluetooth y GPS opcional',
    'Temperatura de -18 °C a +50 °C y humedad de 0 a 100 %',
    'Detección de apertura no autorizada por luminosidad',
    'Alerta inmediata ante jammer o inhibidor de señal',
    'Acelerómetro de 3 ejes para detectar golpes',
  ],
  order: 1,
  images: photos(['dispositivo-iot.jpg', 'Dispositivo IoT CARGOVIU® con su etiqueta']),
  hotspots: withKeys([
    hs('Luminosidad', 'Apertura no autorizada', 0.55, 0.85),
    hs('Ubicación', 'LBS · WiFi · Bluetooth · GPS', -0.55, 0.32),
    hs('Temperatura y humedad', '-18 °C a +50 °C · 0–100 %', 0.55, -0.1),
    hs('Impacto', 'Acelerómetro de 3 ejes', -0.55, -0.55),
    hs('Anti-jammer', 'Alerta de inhibidor de señal', 0.55, -0.85),
  ]),
  specs: withKeys([
    spec('Ubicación', 'LBS, WiFi, Bluetooth, GPS opcional'),
    spec('Temperatura', '-18 °C a +50 °C'),
    spec('Humedad', '0 – 100 %'),
    spec('Luminosidad', 'Detección de apertura de puerta o contenedor'),
    spec('Impacto', 'Acelerómetro de 3 ejes'),
    spec('Jammer', 'Alerta de inhibidor de señal activo'),
  ]),
})

product('sosimo-sticker-plus', {
  name: 'SOSIMO Sticker Plus',
  category: 'sticker',
  tagline: 'Localizador GPS adhesivo',
  description:
    'Etiqueta adhesiva de fácil colocación en paquetes y superficies planas. Encendido rápido mediante pestaña despegable.',
  highlights: ['BLE 5.0 con cobertura de 80+ metros', 'Batería de 12 meses', 'Alertas por sonido, geocerca e historial'],
  recommendedUse: 'Gestión logística · Cadena de suministro · Paquetes',
  order: 2,
  images: photos(['sticker-plus.jpg', 'SOSIMO Sticker Plus, localizador GPS adhesivo']),
  specs: withKeys([
    spec('Dimensiones', '95 × 65 × 1.7 mm'),
    spec('Batería', '12 meses (10 g)'),
    spec('Tipo de batería', 'Li-MnO2 interna, 540 mAh'),
    spec('Conectividad', 'BLE 5.0, cobertura de 80+ metros'),
    spec('Temperatura de operación', '-20 °C a +50 °C'),
    spec('Alertas', 'Sonido, geocerca e historial'),
  ]),
})

product('sosimo-sticker', {
  previewShape: 'stickerflex',
  name: 'SOSIMO Sticker',
  category: 'sticker',
  tagline: 'Etiqueta ultra flexible',
  description:
    'Adhesivo diseñado con tecnología flexible para superficies curvas. Incluye batería ecológica apta para transporte aéreo.',
  highlights: ['Batería ecológica apta para aviones (40 días de uso)', 'Bluetooth 5.3 BLE hasta 70 metros libres', 'Historial de ruta en app o web'],
  order: 3,
  images: photos(['sticker.jpg', 'SOSIMO Sticker, etiqueta ultra flexible']),
  specs: withKeys([
    spec('Medidas y peso', '65 × 56 mm (4 g)'),
    spec('Grosor', '0.4 mm a 1.2 mm'),
    spec('Materiales', 'Papel impermeable / papel térmico'),
    spec('Conectividad', 'Bluetooth 5.3 BLE, hasta 70 m libres'),
    spec('Batería', 'Ecológica, apta para avión (40 días de uso)'),
    spec('Seguimiento', 'Historial de ruta en app o web'),
  ]),
})

product('sosimo-magnet', {
  name: 'SOSIMO Magnet',
  category: 'magnet',
  tagline: 'Rastreo robusto para equipos sensibles y de alto valor',
  description:
    'Rueda magnética todoterreno para posicionar equipos sensibles o de alto valor. Cuenta con un potente imán para fijarlo de forma segura donde lo necesites. Permite consultar el historial de movimiento mediante una aplicación o URL específica.',
  highlights: ['Potente imán de fijación', 'Batería ecológica de hasta 2 años', 'Instalación sencilla, historial de movimiento y seguimiento continuo'],
  recommendedUse: 'Equipos sensibles o de alto valor',
  order: 4,
  images: photos(['magnet.jpg', 'SOSIMO Magnet, rueda magnética todoterreno']),
  specs: withKeys([
    spec('Peso', '12 g'),
    spec('Batería', 'Iones de zinc-manganeso, 25 mAh, duración de 2 años'),
    spec('Conectividad', 'Bluetooth 5.3, conexión BLE de 80+ metros'),
    spec('Alcance', '70 metros en área abierta y sin obstáculos'),
    spec('Certificaciones', 'CE, FCC, RoHS'),
  ]),
})

product('sosimo-keyring', {
  name: 'SOSIMO KeyRing',
  category: 'keyring',
  tagline: 'Localización discreta para mascotas y objetos personales',
  description:
    'Diseñado para localizar objetos personales extraviados y mantenerte al tanto de tus seres queridos. Su tamaño, similar al de un reloj de pulsera, facilita llevarlo en un cordón o llavero. Funciona con rastreo Bluetooth colaborativo.',
  highlights: ['Alerta de perímetro', 'Batería de hasta 2 años', 'Compatible con Android e iOS'],
  recommendedUse: 'Mascotas · Objetos personales',
  featured: true,
  order: 5,
  images: photos(
    ['keyring.jpg', 'SOSIMO KeyRing'],
    ['keyring-mascotas.jpg', 'Mascotas'],
    ['keyring-objetos.jpg', 'Objetos personales'],
    ['keyring-perimetro.jpg', 'Alerta de perímetro'],
  ),
  specs: withKeys([
    spec('Dimensiones', '38 mm × 9.2 mm'),
    spec('Peso', '12 g'),
    spec('Batería', 'Hasta 2 años'),
    spec('Compatibilidad', 'Android e iOS'),
    spec('Certificaciones', 'CE, FCC'),
  ]),
})

// ───────────────────────── INDUSTRIAS
const industry = (id, o) => docs.push({ _id: `industry-${id}`, _type: 'industry', slug: { _type: 'slug', current: id }, ...o })

industry('manufactura-alto-valor', {
  name: 'Manufactura / alto valor',
  icon: '🏭',
  headline: 'Control de embarques de alto valor con datos verificables',
  description: 'Monitoreo de condición + seguridad + trazabilidad para reducir pérdidas, tiempos muertos y reclamos.',
  benefits: withKeys([
    benefit('Reducción de incidentes y pérdidas', 'Alertas automáticas y detección oportuna de apertura o manipulación.'),
    benefit('Evidencia para auditoría y aseguradoras', 'Datos duros y certificados para compliance operativo y reclamos.'),
    benefit('Visibilidad ejecutiva en tiempo real', 'Información clave para toma de decisiones y control de operación.'),
  ]),
  order: 1,
})
industry('alimentos-perecederos', {
  name: 'Alimentos perecederos',
  icon: '🍎',
  headline: 'Menos merma, más control: visibilidad en tiempo real',
  description: 'Monitorea condición y seguridad del embarque para actuar antes de que el producto pierda la cadena de frío.',
  flowSteps: [
    'Activar: colocar en el lote',
    'Monitoreo: temperatura de 4.2 °C en viaje',
    '¿Rango crítico? De -18 °C a +8 °C',
    'Alerta: aviso inmediato',
    'Reporte: evidencia de entrega',
  ],
  order: 2,
})
industry('cadena-de-frio-farmaceutica', {
  name: 'Cadena de frío farmacéutica',
  icon: '💊',
  headline: 'Monitoreo en tiempo real y trazabilidad de punta a punta',
  description:
    'Dispositivos IoT multi-sensor + plataforma en la nube + alertas para proteger productos sensibles y reducir riesgos operativos.',
  benefits: withKeys([
    benefit('Menos excursiones de temperatura', 'Alertas automáticas y monitoreo continuo grado a grado.'),
    benefit('Cadena de custodia auditada', 'Trazabilidad completa para auditorías y control de calidad.'),
    benefit('Tableros ejecutivos', 'Decisiones rápidas de operación, calidad y cumplimiento normativo.'),
  ]),
  order: 3,
})
industry('operadores-logisticos-3pl', {
  name: 'Operadores logísticos (3PL)',
  icon: '🏬',
  headline: 'Cumplimiento en cada embarque',
  description: 'Plataforma en la nube + hardware IoT + alertas y dashboards para entregar visibilidad end-to-end como servicio.',
  benefits: withKeys([
    benefit('Menos excepciones de entrega', 'Mayor confiabilidad y cumplimiento de SLAs acordados con clientes.'),
    benefit('Seguridad multi-capa', 'Combinación de dispositivo, plataforma en la nube y analítica en vivo.'),
    benefit('Diferenciación comercial', 'Convierte la visibilidad en tiempo real en propuesta de valor para tus cuentas.'),
  ]),
  order: 4,
})
industry('retail-distribucion', {
  name: 'Retail / distribución',
  icon: '🛒',
  headline: 'Control y trazabilidad para reducir merma y mejorar OTIF',
  description: 'Visibilidad en tránsito y alertas para actuar antes del problema (no después del reclamo).',
  benefits: withKeys([
    benefit('Menos excepciones', 'Mejor confiabilidad de entregas a tiendas y almacenes centrales.'),
    benefit('Reducción de incidentes', 'Seguridad perimetral y trazabilidad total contra mermas desconocidas.'),
    benefit('Tablero operativo', 'Reportes ejecutivos detallados por ruta, viaje y tienda de destino.'),
  ]),
  order: 5,
})
industry('cross-border-usmca', {
  name: 'Cross-border / USMCA',
  icon: '🛃',
  headline: 'Cruces fronterizos con menos incertidumbre',
  description:
    'Diseñado para cadenas transfronterizas donde el tiempo y la evidencia importan, optimizando rutas y respuesta a incidentes con analítica en tiempo real.',
  benefits: withKeys([
    benefit('Consultoría', 'Especializada.'),
    benefit('Trazabilidad', 'Total de la ruta.'),
    benefit('Inteligencia', 'Logística predictiva.'),
    benefit('Control total', 'En aduana y carretera.'),
  ]),
  order: 6,
})

// Tarjetas destacadas y cifras por industria (presentación comercial)
const extra = {
  'industry-manufactura-alto-valor': { highlight: { icon: '🛡️', title: 'Protección máxima de carga', text: 'Seguridad y trazabilidad verificada durante todo el traslado.' } },
  'industry-cadena-de-frio-farmaceutica': {
    stats: withKeys([
      { _type: 'stat', value: 95, suffix: '%', label: 'Reducción de excursiones de temperatura' },
      { _type: 'stat', value: 92, suffix: '%', label: 'Disminución de incidentes de robo' },
      { _type: 'stat', value: 340, suffix: '%', label: 'ROI estimado en 18 meses' },
    ]),
  },
  'industry-operadores-logisticos-3pl': { highlight: { icon: '🏬', title: 'Visibilidad como servicio', text: 'Añade valor y retención a tu cartera logística con tecnología de punta.' } },
  'industry-retail-distribucion': { highlight: { icon: '📦', title: 'Entregas a tiempo y completas', text: 'Acelera los índices OTIF reduciendo tiempos de espera y aclaración de mercancías.' } },
}
for (const d of docs) if (extra[d._id]) Object.assign(d, extra[d._id])

// ───────────────────────── VIDEOS (sin archivo: el cliente los carga desde el panel)
const video = (id, order, title, description) =>
  docs.push({ _id: `video-${id}`, _type: 'video', title, description, source: { _type: 'mediaSource', sourceType: 'url' }, showOnHome: true, order })
video('instrucciones', 1, 'Instrucciones de uso', 'Cómo activar y colocar el dispositivo')
video('catalogo', 2, 'Catálogo de soluciones GPS', 'Conoce toda la línea de productos SOSIMO®')
video('plataforma', 3, 'Página web y aplicación', 'Gestiona activos, geocercas y reportes desde la web o la app')

// ───────────────────────── PREGUNTAS PARA EL CHATBOT
const faq = (order, question, answer, keywords = []) =>
  docs.push({ _id: `faq-${order}`, _type: 'faq', question, answer, keywords, active: true, order })

faq(1, '¿Qué es SOSIMO®?', 'SOSIMO® es una solución integral de trazabilidad y monitoreo inteligente de productos y activos en tiempo real. Brinda reportes y alertas configurables en nuestra plataforma, de acuerdo con la necesidad de cada cliente. Somos distribuidor autorizado CARGOVIU®.', ['empresa', 'quienes son', 'que hacen', 'nosotros'])
faq(2, '¿Qué mide el dispositivo?', 'Ubicación (LBS, WiFi, Bluetooth y GPS opcional), luminosidad para detectar aperturas, presencia de jammer, temperatura de -18 °C a +50 °C, humedad de 0 a 100 % e impactos con acelerómetro de 3 ejes.', ['sensores', 'mide', 'funciones', 'capacidades', 'caracteristicas'])
faq(3, '¿Cómo se instala el dispositivo?', 'Se adhiere directamente al pallet, bulto o contenedor antes de salir del almacén o la fábrica. La instalación es ágil y no requiere herramientas.', ['instalar', 'colocar', 'poner', 'instalacion', 'activar'])
faq(4, '¿Qué pasa si alguien usa un inhibidor de señal (jammer)?', 'El dispositivo tiene capacidad de alertamiento inmediato cuando detecta la presencia de un jammer o inhibidor de señal activo durante el viaje.', ['jammer', 'inhibidor', 'bloqueo', 'senal', 'robo'])
faq(5, '¿Sirve para cadena de frío?', 'Sí. Mide temperatura de -18 °C a +50 °C y humedad de 0 a 100 %, con alertas automáticas por umbrales y reportes con evidencia para auditorías.', ['frio', 'temperatura', 'farmaceutico', 'pharma', 'refrigerado', 'perecederos'])
faq(6, '¿Cómo me avisan si algo sale mal?', 'La plataforma envía alertas inmediatas ante desviaciones de ruta, aperturas no autorizadas, golpes o temperaturas fuera de rango. Las notificaciones se reciben en un solo lugar: plataforma web y app para iOS y Android.', ['alerta', 'aviso', 'notificacion', 'avisan'])
faq(7, '¿Tienen app o plataforma web?', 'Sí. Puedes ver la ubicación y el estado de tus activos en la plataforma web, la app (iOS y Android), la WebApp y con el Agente de IA. También puedes crear geocercas, automatizaciones y reportes configurables.', ['app', 'aplicacion', 'plataforma', 'web', 'dashboard', 'tablero'])
faq(8, '¿Qué es el Agente AI CARGOVIU®?', 'Es inteligencia artificial que visualiza consultas en la nube y convierte datos logísticos en información accionable.', ['ia', 'inteligencia artificial', 'agente', 'ai'])
faq(9, '¿Qué productos ofrecen?', 'Contamos con el dispositivo IoT multisensor CARGOVIU®, SOSIMO Sticker Plus, SOSIMO Sticker, SOSIMO Magnet y SOSIMO KeyRing. Puedes verlos con sus especificaciones en la sección de Productos.', ['productos', 'catalogo', 'modelos', 'sticker', 'magnet', 'keyring', 'llavero'])
faq(10, '¿Cuánto dura la batería?', 'Depende del modelo. Sticker Plus: hasta 12 meses. Sticker: batería ecológica apta para avión (40 días de uso). Magnet y KeyRing: hasta 2 años. Para el dispositivo multisensor, consulta con un asesor según tu intervalo de reporte.', ['bateria', 'duracion', 'dura', 'carga'])
faq(11, '¿Para qué industrias funciona?', 'Manufactura y alto valor, alimentos perecederos, cadena de frío farmacéutica, operadores logísticos (3PL), retail y distribución, y cross-border / USMCA.', ['industrias', 'sectores', 'casos de uso', 'quien lo usa'])
faq(12, '¿Cómo agendo una Discovery Session?', 'Escríbenos por WhatsApp o correo, o llena el formulario de contacto de esta página. Un asesor te contactará para entender tu operación y recomendar la solución adecuada.', ['agendar', 'cita', 'demo', 'demostracion', 'reunion', 'contacto', 'cotizar', 'precio', 'costo'])
faq(13, '¿Cómo contacto a un asesor?', 'Puedes hablar con Víctor Luna (55 3888 5928, Victor.lunaont@sosimosm.com) o con Mario Plata (55 6963 8950, mario.plata@sosimosm.com).', ['telefono', 'correo', 'whatsapp', 'asesor', 'hablar', 'llamar'])

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, 'seed.ndjson')
// Uso parcial: node seed/build-seed.mjs --solo homePage,industry-
// (solo escribe los documentos cuyo _id empiece con esos prefijos; así no se pisan cambios del cliente)
const soloArg = process.argv.find((a) => a.startsWith('--solo='))
const prefixes = soloArg ? soloArg.slice(7).split(',').filter(Boolean) : null
const selected = prefixes ? docs.filter((d) => prefixes.some((p) => d._id.startsWith(p))) : docs
writeFileSync(out, selected.map((d) => JSON.stringify(d)).join('\n') + '\n', 'utf8')
console.log(`✔ ${selected.length} documentos escritos en ${out}`)
