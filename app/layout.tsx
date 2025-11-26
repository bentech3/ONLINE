import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'BBUC Online Notice Board System',
  description: 'Official digital notice board for Bishop Barham University College',
  keywords: ['BBUC', 'notice board', 'university', 'announcements'],
  authors: [{ name: 'BBUC IT Department' }],
  openGraph: {
    title: 'BBUC Online Notice Board System',
    description: 'Stay updated with official notices and announcements from BBUC',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
          {children}
        </div>
      </body>
    </html>
  )
}