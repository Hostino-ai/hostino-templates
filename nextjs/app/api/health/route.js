export const dynamic = 'force-dynamic'

export function GET() {
  return Response.json({ ok: true, node: process.version, time: new Date().toISOString() })
}
