import './globals.css'
import { Toaster } from 'sonner'
import { Plus_Jakarta_Sans } from 'next/font/google'

// One modern font for the whole site. Next.js serves it from our own domain.
const font = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
})

export const metadata = {
  title: {
    default: 'Your own online store, in one minute',
    template: '%s',
  },
  description: 'Create your own store and sell products.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={font.variable} suppressHydrationWarning>
      <body>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  )
}
