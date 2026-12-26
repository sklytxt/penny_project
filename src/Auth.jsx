
import { useState } from 'react'
import { supabase } from './lib/supabaseClient'
import PennyLogo from './PennyLogo'

export default function Auth({ darkMode }) {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        })

        if (error) throw error

        if (!data.session) {
          setMessage('Account created! Check your email to verify your account.')
        } else {
          setMessage('Account created successfully!')
        }
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const inputTheme = darkMode
    ? 'border-[#40564C] bg-[#1B2B25] text-gray-100'
    : 'border-gray-200 bg-white text-[#193B2D]'
  const pageTheme = darkMode
    ? 'bg-[#10251D] text-gray-100'
    : 'bg-[#f5f7f2] text-[#193B2D]'
  const cardTheme = darkMode ? 'bg-[#24352F]' : 'bg-white'

  return (
    <div className={`min-h-screen flex items-center justify-center p-6 ${pageTheme}`}>
      <div className={`w-full max-w-md rounded-2xl p-8 shadow-sm ${cardTheme}`}>
        <div className="mb-2 flex items-center gap-3">
          <PennyLogo className="h-12 w-12 text-2xl" />
          <h1
            className={`text-3xl font-bold ${
              darkMode ? 'text-[#CDE8D5]' : 'text-[#193B2D]'
            }`}
          >
            Penny
          </h1>
        </div>

        <p className="text-gray-500 mb-8">
          Your money, understood.
        </p>

        <h2 className="text-xl font-semibold mb-2">
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h2>

        <p className="text-gray-500 text-sm mb-6">
          {isLogin
            ? 'Log in to manage your finances.'
            : 'Create an account to get started with Penny.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-600 ${inputTheme}`}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-600 ${inputTheme}`}
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#193B2D] text-white rounded-lg p-3 font-medium hover:bg-[#24513D] disabled:opacity-50"
          >
            {loading
              ? 'Please wait...'
              : isLogin
                ? 'Log In'
                : 'Create Account'}
          </button>
        </form>

        {message && (
          <p className="text-sm mt-4 text-gray-600" role="status">
            {message}
          </p>
        )}

        <p className="text-center text-sm text-gray-500 mt-6">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}
          {' '}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin)
              setMessage('')
            }}
            className="text-[#193B2D] font-semibold"
          >
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </p>
      </div>
    </div>
  )
}