export const metadata = {
  title: 'Hostino Next.js starter',
  description: 'A Next.js app ready to deploy on Hostino Node.js hosting',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#f5f7fa', color: '#27374D' }}>{children}</body>
    </html>
  )
}
