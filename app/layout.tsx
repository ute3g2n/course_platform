import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import { createClient } from '@/lib/supabase/server'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'CourseHub',
  description: 'オンライン講座プラットフォーム',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const email = data?.claims?.email ?? null

  return (
    <html
      lang="ja"
      data-theme="light"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      style={{ colorScheme: 'light only', backgroundColor: '#f8f9fb' }}
    >
      <body className="min-h-full flex flex-col bg-[#f8f9fb] text-[#1a1a2e]">
        <Header email={email} />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-gray-200 bg-white py-8 mt-auto">
          <div className="max-w-6xl mx-auto px-6 text-center text-xs text-gray-400">
            &copy; 2026 CourseHub. All rights reserved.
          </div>
        </footer>
      </body>
    </html>
  )
}
