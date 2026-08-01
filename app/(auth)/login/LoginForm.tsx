'use client'

import { useActionState } from 'react'

type Props = {
  action: (prevState: { error: string } | null, formData: FormData) => Promise<{ error: string } | null>
  redirectTo?: string
}

export default function LoginForm({ action, redirectTo }: Props) {
  const [state, formAction, isPending] = useActionState(action, null)

  return (
    <form action={formAction} className="space-y-5">
      {redirectTo && (
        <input type="hidden" name="redirectTo" value={redirectTo} />
      )}
      {state?.error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-lg px-4 py-3 border border-red-100">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          {state.error}
        </div>
      )}
      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-[#1a1a2e] mb-1.5">
          メールアドレス
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-[#1a1a2e] placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#a435f0]/30 focus:border-[#a435f0] transition-all"
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-semibold text-[#1a1a2e] mb-1.5">
          パスワード
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-[#1a1a2e] placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#a435f0]/30 focus:border-[#a435f0] transition-all"
        />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-[#a435f0] text-white rounded-lg py-3 text-sm font-bold hover:bg-[#8710d8] transition-all hover:shadow-lg hover:shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
      >
        {isPending ? 'ログイン中...' : 'ログイン'}
      </button>
    </form>
  )
}
