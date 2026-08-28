/*
   Vercel Serverless Function — Telegram Notification Relay
   ----------------------------------------------------------
   Why this exists:
   The visitor's browser should NEVER call api.telegram.org directly,
   because Telegram's API is network-blocked in some countries (e.g.
   Pakistan), so a local visitor couldn't send a message. Instead the
   browser POSTs to this function on YOUR domain, and this function
   (running on Vercel's servers, outside the blocked region) forwards
   the message to Telegram.

   Security:
   Your Telegram BOT TOKEN is read here from environment variables and
   never shipped to the browser. Set these in Vercel (Settings -> Env
   Variables) or in a local .env for development:
     TELEGRAM_BOT_TOKEN=8849369333:AAG...           (from @BotFather)
     TELEGRAM_CHAT_ID=5322635679                   (from @userinfobot)

   Local testing:  install vercel CLI, then
     vercel dev
   and the endpoint runs at http://localhost:3000/api/telegram
*/

const TELEGRAM_API = 'https://api.telegram.org'

export default async function handler(req, res) {
  // Only accept POST
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID

  if (!token) {
    return res.status(500).json({ ok: false, error: 'TELEGRAM_BOT_TOKEN not configured' })
  }
  if (!chatId) {
    return res.status(500).json({ ok: false, error: 'TELEGRAM_CHAT_ID not configured' })
  }

  const { name, email, service, message } = req.body || {}

  const cleaned = {
    name: String(name || '').trim() || 'Anonymous',
    email: String(email || '').trim() || '—',
    service: String(service || '').trim() || '—',
    message: String(message || '').trim() || '—',
  }

  const text =
    `<b>New Contact Inquiry</b>\n` +
    `<b>Name:</b> ${escapeTg(cleaned.name)}\n` +
    `<b>Email:</b> ${escapeTg(cleaned.email)}\n` +
    `<b>Service:</b> ${escapeTg(cleaned.service)}\n` +
    `<b>Message:</b> ${escapeTg(cleaned.message)}`

  try {
    const params = new URLSearchParams({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: 'true',
    })

    const r = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    })

    const data = await r.json()

    if (!r.ok || data.ok !== true) {
      return res.status(502).json({
        ok: false,
        error: data.description || 'Telegram API error',
      })
    }

    return res.status(200).json({ ok: true })
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Telegram relay failed' })
  }
}

function escapeTg(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
