import {defineField} from 'sanity'

export const iconOptions = [
  {title: '📍 Ubicación', value: '📍'},
  {title: '🌡️ Temperatura', value: '🌡️'},
  {title: '💧 Humedad', value: '💧'},
  {title: '💡 Luz', value: '💡'},
  {title: '📈 Gráficas / impacto', value: '📈'},
  {title: '🛡️ Seguridad', value: '🛡️'},
  {title: '📡 Dispositivo', value: '📡'},
  {title: '🤖 Inteligencia artificial', value: '🤖'},
  {title: '☁️ Nube', value: '☁️'},
  {title: '🎧 Soporte', value: '🎧'},
  {title: '📦 Producto / paquete', value: '📦'},
  {title: '🛰️ Satélite', value: '🛰️'},
  {title: '🔋 Batería', value: '🔋'},
  {title: '🧲 Imán', value: '🧲'},
  {title: '🔔 Alertas', value: '🔔'},
  {title: '🚚 Transporte', value: '🚚'},
  {title: '🏭 Industria', value: '🏭'},
  {title: '🍎 Alimentos', value: '🍎'},
  {title: '💊 Farmacéutico', value: '💊'},
  {title: '🏬 Almacén / 3PL', value: '🏬'},
  {title: '🛒 Retail', value: '🛒'},
  {title: '🛃 Aduana / frontera', value: '🛃'},
  {title: '🌎 Global', value: '🌎'},
  {title: '✅ Check', value: '✅'},
]

/** Atajo para definir un campo con título y explicación en español. */
export const f = (
  name: string,
  title: string,
  type: string,
  description?: string,
  extra: Record<string, any> = {},
) => defineField({name, title, type, description, ...extra} as any)

/** Atajo para una lista de textos simples (por ejemplo "puntos destacados"). */
export const strings = (name: string, title: string, description?: string, extra: Record<string, any> = {}) =>
  f(name, title, 'array', description, {of: [{type: 'string'}], ...extra})

export const required = (r: any) => r.required().error('Este dato es obligatorio')
