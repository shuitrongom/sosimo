// Cloudflare Pages Function: recibe el formulario de contacto y lo envía por correo con Resend.
// Variables (Cloudflare → Pages → Settings → Variables and Secrets):
//   RESEND_API_KEY   (secreto)  llave de https://resend.com
//   CONTACT_TO       correo(s) que reciben los mensajes, separados por coma
//   CONTACT_FROM     remitente verificado en Resend, ej: "SOSIMO Web <web@sosimosm.com>"
//   TURNSTILE_SECRET (opcional) secreto de Cloudflare Turnstile (anti-spam)

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'}})

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]!)

export async function onRequestPost(context: any) {
  const {request, env} = context

  let d: Record<string, any>
  try {
    d = await request.json()
  } catch {
    return json({error: 'Solicitud inválida'}, 400)
  }

  // Trampa para robots: este campo debe venir vacío.
  if (d.website) return json({ok: true})

  const name = String(d.name || '').trim().slice(0, 100)
  const email = String(d.email || '').trim().slice(0, 160)
  const company = String(d.company || '').trim().slice(0, 120)
  const phone = String(d.phone || '').trim().slice(0, 30)
  const interest = String(d.interest || '').trim().slice(0, 120)
  const message = String(d.message || '').trim().slice(0, 2000)

  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return json({error: 'Datos incompletos'}, 400)

  // Verificación anti-spam (solo si se configuró Turnstile)
  if (env.TURNSTILE_SECRET) {
    const token = d['cf-turnstile-response']
    if (!token) return json({error: 'Verificación requerida'}, 400)
    const form = new FormData()
    form.append('secret', env.TURNSTILE_SECRET)
    form.append('response', token)
    const ip = request.headers.get('CF-Connecting-IP')
    if (ip) form.append('remoteip', ip)
    const v: any = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {method: 'POST', body: form}).then((r) => r.json())
    if (!v?.success) return json({error: 'Verificación fallida'}, 400)
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    return json({error: 'El envío de correos aún no está configurado'}, 503)
  }

  const html = `
    <h2>Nuevo contacto desde el sitio web</h2>
    <p><b>Nombre:</b> ${esc(name)}</p>
    <p><b>Empresa:</b> ${esc(company) || '—'}</p>
    <p><b>Correo:</b> ${esc(email)}</p>
    <p><b>Teléfono:</b> ${esc(phone) || '—'}</p>
    <p><b>Le interesa:</b> ${esc(interest) || '—'}</p>
    <p><b>Mensaje:</b><br>${esc(message).replace(/\n/g, '<br>') || '—'}</p>`

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json'},
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: String(env.CONTACT_TO).split(',').map((x: string) => x.trim()).filter(Boolean),
      reply_to: email,
      subject: `Nuevo contacto: ${name}${interest ? ' · ' + interest : ''}`,
      html,
    }),
  })

  if (!res.ok) return json({error: 'No se pudo enviar'}, 502)
  return json({ok: true})
}

export async function onRequest() {
  return json({error: 'Método no permitido'}, 405)
}
