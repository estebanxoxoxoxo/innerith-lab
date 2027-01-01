// Función de Vercel: recibe los formularios del sitio y los manda por mail con Resend.
// La clave va en la variable de entorno RESEND_API_KEY, nunca en el código.
// Está en JavaScript a propósito: así Vercel no depende de la versión de TypeScript del proyecto.
const TO = 'andres@innerith.com';
// Remitente de prueba de Resend: solo entrega a la casilla dueña de la cuenta, por eso la cuenta tiene
// que ser de andres@innerith.com. Con el dominio verificado se puede cambiar por uno propio (MAIL_FROM).
const FROM = process.env.MAIL_FROM || 'Innerith Lab <onboarding@resend.dev>';

const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;
const reply = (status) => Response.json({ ok: status === 200 }, { status });
const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export async function POST(request) {
  // Solo JSON: un formulario de otro sitio no puede mandarlo sin que el navegador lo frene.
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415);

  let data;
  try {
    data = await request.json();
  } catch {
    return reply(400);
  }
  if (!data || typeof data !== 'object') return reply(400);

  // Campo trampa: las personas no lo ven; los bots lo completan. Se les dice que salió bien.
  if (data.website) return reply(200);

  const email = clean(data.email, 254);
  if (!EMAIL.test(email)) return reply(400);

  let subject;
  let text;
  if (data.form === 'newsletter') {
    subject = `Nueva suscripción: ${email}`;
    text = `${email} quiere recibir artículos y noticias.`;
  } else if (data.form === 'contact') {
    const topic = clean(data.subject, 200).replace(/\s+/g, ' ');
    const message = clean(data.message, 10000);
    if (!topic || !message) return reply(400);
    subject = `Contacto: ${topic}`;
    text = `De: ${email}\nAsunto: ${topic}\n\n${message}`;
  } else {
    return reply(400);
  }

  if (!process.env.RESEND_API_KEY) {
    console.error('Falta la variable de entorno RESEND_API_KEY');
    return reply(500);
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      // Al responder el mail, la respuesta va a quien escribió.
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject, text }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return reply(200);
    console.error('Resend rechazó el envío', response.status, await response.text());
  } catch (error) {
    console.error('No se pudo llegar a Resend', error);
  }
  return reply(502);
}
