import { login } from './actions'
import Link from 'next/link'
import LoginForm from './LoginForm'

export const metadata = { title: 'ログイン — CourseHub' }

type Props = { searchParams: Promise<{ redirect?: string }> }

export default async function LoginPage({ searchParams }: Props) {
  const { redirect: redirectTo } = await searchParams

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#f8f9fb] px-4">
      <div className="w-full max-w-md">
        {/* Logo area */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#a435f0] to-[#8710d8] shadow-lg shadow-purple-500/20 mb-4">
            <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-[#1a1a2e]">ログイン</h1>
          <p className="mt-2 text-sm text-gray-400">アカウントにログインして学習を続けましょう</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <LoginForm action={login} redirectTo={redirectTo} />

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500">
              アカウントをお持ちでない方は{' '}
              <Link href="/signup" className="text-[#a435f0] font-semibold hover:text-[#8710d8] transition-colors">
                会員登録
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
