import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import { verifySession } from '@/lib/auth'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Lead Management System & WFM Tracking Portal',
  description: 'Track Lead Lifecycle from Database to Delivery',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await verifySession()

  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <body className={`${inter.className} bg-slate-50 dark:bg-slate-900 min-h-screen text-slate-900 dark:text-slate-50`}>
        <Navbar session={session} />
        <main className={session ? "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full" : ""}>
          {children}
        </main>
      </body>
    </html>
  )
}
