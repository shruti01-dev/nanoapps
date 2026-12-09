import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { resendFirebaseVerification } from '../lib/firebase'
import PasswordField from '../components/PasswordField'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const verified = params.get('verified') === '1'

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      const next = params.get('next')
      navigate(next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 min-[480px]:px-6 min-[480px]:py-16">
        <div className={`bracket-card w-full max-w-sm px-4 py-6 min-[480px]:px-6 min-[480px]:py-8 ${verified ? 'bg-tile-green' : 'bg-tile-blue'}`}>
          {verified ? (
            <>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-paper text-tile-green-ink">
                <Check size={22} strokeWidth={2.5} aria-hidden />
              </span>
              <h1 className="mt-4 font-display text-2xl font-semibold text-ink">Your email is verified</h1>
              <p className="mt-2 text-sm text-ink/70">
                The account is ready. Log in with the email and password you registered.
              </p>
            </>
          ) : (
            <>
              <h1 className="font-display text-2xl font-semibold text-ink">Log in</h1>
              <p className="mt-2 text-sm text-ink/60">
                Access your dashboard, purchases, and downloads.
              </p>
            </>
          )}

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-ink/80">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink/80">Password</label>
              <PasswordField required value={password} onChange={setPassword} className="mt-1" />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
            {error.toLowerCase().includes('verify') && (
              <button
                type="button"
                className="text-sm font-medium text-teal hover:underline"
                onClick={() =>
                  resendFirebaseVerification(email, password)
                    .then(() => setError('Verification email sent. Open it, then log in.'))
                    .catch((err) => setError(err.message || 'Could not send the verification email.'))
                }
              >
                Resend verification email
              </button>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 bg-blue px-4 py-3 text-sm font-medium text-paper transition hover:bg-blueprint disabled:opacity-60"
            >
              {loading ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <p className="mt-4 text-sm">
            <Link to="/forgot-password" className="font-medium text-teal hover:underline">
              Forgot password?
            </Link>
          </p>

          <p className="mt-6 text-sm text-ink/60">
            Don't have an account?{' '}
            <Link to="/register" className="font-medium text-teal hover:underline">
              Register
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}