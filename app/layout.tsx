import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter'
})

const playfair = Playfair_Display({ 
  subsets: ["latin"],
  variable: '--font-playfair'
})

export const metadata: Metadata = {
  metadataBase: new URL('https://import24.netlify.app'),
  title: '24Import | Regalos de Navidad · Relojes',
  description: 'Catálogo de relojes AAA+ con atención personalizada por WhatsApp, entrega coordinada en Buenos Aires y envíos a todo el país.',
  generator: 'v0.app',
  keywords: ['relojes', 'alta gama', 'rolex', 'tag heuer', 'argentina', 'buenos aires'],
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: '24Import | Especial de Navidad',
    description: 'Relojes desde $160.000. Consultá ideas de regalo y fechas de entrega por WhatsApp.',
    url: '/',
    siteName: '24Import',
    locale: 'es_AR',
    type: 'website',
    images: [{ url: '/og.png', width: 1672, height: 941, alt: '24Import — Elegí tu próximo reloj' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '24Import | Especial de Navidad',
    description: 'Relojes desde $160.000. Consultá ideas de regalo y fechas de entrega por WhatsApp.',
    images: ['/og.png'],
  },
}

export const viewport: Viewport = {
  themeColor: '#0D0D0D',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${inter.variable} ${playfair.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
