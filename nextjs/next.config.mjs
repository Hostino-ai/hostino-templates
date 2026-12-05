/** @type {import('next').NextConfig} */
// Published on a path (e.g. https://example.com/app/)? Set BASE_PATH=/app before the build (the Hostino deploy
// action does this for you when you give it an app-uri).
const nextConfig = {
  poweredByHeader: false,
  ...(process.env.BASE_PATH ? { basePath: process.env.BASE_PATH.replace(/\/+$/, '') } : {}),
}
export default nextConfig
