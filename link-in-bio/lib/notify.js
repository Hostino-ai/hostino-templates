// Optional instant message to the owner on every new order, booking or sign-up.
//   Bale (works inside Iran):  BALE_BOT_TOKEN and BALE_CHAT_ID
//   Telegram:                  TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID
// Create the bot with @BotFather in Bale or Telegram. Nothing is sent when the variables are missing,
// and a failed message never blocks the visitor.
async function notifyOwner(text) {
  const targets = []
  if (process.env.BALE_BOT_TOKEN && process.env.BALE_CHAT_ID) targets.push(['https://tapi.bale.ai', process.env.BALE_BOT_TOKEN, process.env.BALE_CHAT_ID])
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) targets.push(['https://api.telegram.org', process.env.TELEGRAM_BOT_TOKEN, process.env.TELEGRAM_CHAT_ID])
  await Promise.all(targets.map(async ([api, token, chat]) => {
    try {
      const r = await fetch(`${api}/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: chat, text }),
        signal: AbortSignal.timeout(8000),
      })
      if (!r.ok) console.error(`notify: ${new URL(api).host} answered ${r.status}`)
    } catch (e) { console.error(`notify: ${new URL(api).host} unreachable (${e.name})`) }
  }))
}

module.exports = { notifyOwner }
