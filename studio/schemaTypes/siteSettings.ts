import { defineType } from 'sanity'
import { f, strings, required } from './helpers'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Datos del sitio, contacto y chatbot',
  type: 'document',
  icon: () => '⚙️',
  groups: [
    { name: 'general', title: 'General', default: true },
    { name: 'contact', title: 'Contacto' },
    { name: 'chat', title: 'Chatbot' },
    { name: 'seo', title: 'Google y estadísticas' },
  ],
  fields: [
    f('companyName', 'Nombre de la empresa', 'string', 'Aparece en el menú, el pie de página y en Google.', { group: 'general', validation: required }),
    f('tagline', 'Frase de la empresa', 'string', 'Ejemplo: Monitoreo inteligente · Visibilidad y control en cada trayecto', { group: 'general' }),
    f('logo', 'Logotipo', 'image', 'Ideal: PNG con fondo transparente. Si lo dejas vacío se muestra el nombre en texto.', { group: 'general' }),
    f('siteUrl', 'Dirección del sitio', 'url', 'Ejemplo: https://www.sosimosm.com', { group: 'general' }),
    f('announcementEnabled', 'Mostrar barra de aviso arriba', 'boolean', 'Una franja delgada arriba de todo el sitio para promociones o avisos.', { group: 'general', initialValue: false }),
    f('announcementText', 'Texto de la barra de aviso', 'string', undefined, { group: 'general', hidden: ({ document }: any) => !document?.announcementEnabled }),
    f('announcementLink', 'Enlace de la barra de aviso (opcional)', 'string', undefined, { group: 'general', hidden: ({ document }: any) => !document?.announcementEnabled }),
    f('footerText', 'Texto del pie de página', 'text', undefined, { group: 'general', rows: 2 }),
    f('privacyUrl', 'Enlace al Aviso de privacidad', 'string', 'Cuando lo tengas, pégalo aquí y aparecerá en el pie de página.', { group: 'general' }),
    f('social', 'Redes sociales', 'array', 'Agrega las que tengan.', {
      group: 'general',
      of: [
        {
          type: 'object',
          name: 'socialLink',
          title: 'Red social',
          fields: [
            f('label', 'Red', 'string', 'Ejemplo: LinkedIn', { validation: required }),
            f('url', 'Enlace', 'url', undefined, { validation: required }),
          ],
          preview: { select: { title: 'label', subtitle: 'url' } },
        },
      ],
    }),

    f('generalEmail', 'Correo general', 'string', 'Ejemplo: info@sosimosm.com', { group: 'contact' }),
    f('mainWhatsapp', 'WhatsApp principal', 'string', 'Solo números, con 52 al inicio y sin espacios. Ejemplo: 525538885928. Lo usa el chatbot y los botones «Cotizar».', { group: 'contact' }),
    f('contacts', 'Asesores de contacto', 'array', 'Personas que aparecen en la sección de contacto.', {
      group: 'contact',
      of: [
        {
          type: 'object',
          name: 'contactPerson',
          title: 'Asesor',
          fields: [
            f('name', 'Nombre', 'string', undefined, { validation: required }),
            f('role', 'Puesto (opcional)', 'string'),
            f('email', 'Correo', 'string'),
            f('phone', 'Teléfono', 'string', 'Se muestra tal como lo escribas. Ejemplo: 55 3888 5928'),
            f('whatsapp', 'WhatsApp (solo números con 52)', 'string', 'Ejemplo: 525538885928'),
          ],
          preview: { select: { title: 'name', subtitle: 'email' } },
        },
      ],
    }),

    f('chatbotEnabled', 'Activar el chatbot', 'boolean', 'Si lo apagas, el globito de chat desaparece del sitio.', { group: 'chat', initialValue: true }),
    f('chatbotAvatar', 'Imagen del asistente (mascota)', 'image', 'PNG con fondo transparente, cuadrado o casi cuadrado, mínimo 400 px. Si lo dejas vacío se usa la mascota SOSIMO incluida en el sitio.', {group: 'chat'}),
    f('chatbotTeaser', 'Globito de saludo junto a la mascota', 'string', 'Aparece unos segundos después de abrir la página. Ejemplo: ¡Hola! Soy SOSIMO, ¿te ayudo?', {group: 'chat'}),
    f('chatbotName', 'Nombre del asistente', 'string', 'Ejemplo: Asistente SOSIMO®', { group: 'chat' }),
    f('chatbotWelcome', 'Mensaje de bienvenida', 'text', 'Lo primero que dice el asistente al abrir el chat.', { group: 'chat', rows: 3 }),
    f('chatbotFallback', 'Mensaje cuando no sabe responder', 'text', 'Se muestra si la pregunta no se parece a ninguna de las que cargaste en «Preguntas y respuestas».', { group: 'chat', rows: 3 }),

    f('seo', 'Google (valores generales del sitio)', 'object', 'Se usan cuando una página no tiene los suyos.', {
      group: 'seo',
      fields: [
        f('defaultTitle', 'Título general', 'string', 'Ejemplo: SOSIMO® | Monitoreo inteligente y trazabilidad de carga en México'),
        f('defaultDescription', 'Descripción general', 'text', undefined, { rows: 3 }),
        f('ogImage', 'Imagen al compartir el sitio', 'image', '1200 × 630 píxeles.'),
        f('gaId', 'Google Analytics (ID de medición)', 'string', 'Empieza con G-. Sirve para saber cuántas personas visitan el sitio.'),
        f('searchConsole', 'Verificación de Google Search Console', 'string', 'Solo el código que te da Google, sin etiquetas.'),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Datos del sitio, contacto y chatbot' }) },
})
