import Link from 'next/link'

export default function Home() {
  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '64px 24px', lineHeight: 1.6 }}>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>It works.</h1>
      <p>This Next.js app is running on Hostino Node.js hosting.</p>
      <p>
        Edit <code>app/page.jsx</code>, then ask your AI tool: <em>“Deploy this project to my Hostino Node.js hosting.”</em>
      </p>
      <p>
        Health check: <Link href="/api/health" prefetch={false}>/api/health</Link>
      </p>
    </main>
  )
}
