import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    root: process.cwd()
  },
  async redirects() {
    return [
      '/suplementy',
      '/stos',
      '/stack-builder',
      '/tracker',
      '/ai-demo',
      '/dashboard',
      '/enhanced-dashboard',
      '/badania',
      '/knowledge',
      '/mozg-anatomia',
      '/narzedzia',
      '/neurotransmittery',
      '/postep',
      '/protokoly',
      '/spolecznosc',
      '/uklad-resistance',
      '/ustawienia',
      '/wiedza'
    ].map((source) => ({ source, destination: '/katalog', permanent: true }))
  }
}

export default nextConfig
