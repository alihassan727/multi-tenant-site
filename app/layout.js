import './globals.css'

export const metadata = {
  title: {
    default: 'Your own online store, in one minute',
    template: '%s',
  },
  description: 'Create your own store and sell products.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
