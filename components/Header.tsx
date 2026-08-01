import Link from 'next/link'
import { logout } from '@/app/actions'

type Props = {
  email?: string | null
}

export default function Header({ email }: Props) {
  return (
    <header className="bg-[#1a1a2e] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-[#a435f0] rounded-lg flex items-center justify-center group-hover:bg-[#8710d8] transition-colors">
            <svg className="w-4.5 h-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            </svg>
          </div>
          <span className="font-bold text-lg tracking-tight">CourseHub</span>
        </Link>

        <nav className="flex items-center gap-3">
          {email ? (
            <>
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 text-sm text-gray-300 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/10"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                管理画面
              </Link>
              <div className="flex items-center gap-2 pl-2 border-l border-white/20">
                <div className="w-8 h-8 rounded-full bg-[#a435f0] flex items-center justify-center text-xs font-bold uppercase">
                  {email.charAt(0)}
                </div>
                <span className="text-sm text-gray-300 hidden md:block max-w-[140px] truncate">
                  {email}
                </span>
                <form action={logout}>
                  <button
                    type="submit"
                    className="text-xs text-gray-400 hover:text-white transition-colors ml-1 px-2 py-1 rounded hover:bg-white/10"
                  >
                    ログアウト
                  </button>
                </form>
              </div>
            </>
          ) : (
            <Link
              href="/login"
              className="text-sm font-semibold bg-[#a435f0] text-white px-5 py-2 rounded-lg hover:bg-[#8710d8] transition-all hover:shadow-lg hover:shadow-purple-500/25"
            >
              ログイン
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
