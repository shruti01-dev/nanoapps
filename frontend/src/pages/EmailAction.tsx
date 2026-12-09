import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PasswordField from '../components/PasswordField'
import {
  applyFirebaseActionCode,
  confirmFirebasePasswordReset,
  verifyFirebasePasswordReset,
} from '../lib/firebase'

type Status = 'working' | 'verified' | 'reset' | 'reset-done' | 'recovered' | 'error' | 'missing'

type ActionLink = { mode: string | null; oobCode: string; done: string | null }

const actionResults = new Map<string, Promise<{ status: Status; message: string }>>()

const readLink = (): ActionLink => {
  const params = new URLSearchParams(window.location.search)
  const fromUrl = {
    mode: params.get('mode'),
    oobCode: params.get('oobCode') || '',
    done: params.get('done'),
  }
  if (fromUrl.oobCode) {
    sessionStorage.setItem('nanoapps-email-action', JSON.stringify(fromUrl))
    return fromUrl
  }
  if (fromUrl.done) return fromUrl
  const saved = sessionStorage.getItem('nanoapps-email-action')
  if (!saved) return fromUrl
  try {
    return JSON.parse(saved) as ActionLink
  } catch {
    return fromUrl
  }
}

export default function EmailAction() {
  const [link] = useState(readLink)
  const [status, setStatus] = useState<Status>('working')
  const [message, setMessage] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    const { mode, oobCode, done } = link
    const show = (next: Status, text = '') => {
      if (!active) return
      setStatus(next)
      setMessage(text)
      if (next === 'reset') setCode(oobCode)
    }

    if (done === 'verified') {
      show('verified')
      return () => {
        active = false
      }
    }
    if (!mode || !oobCode) {
      show('missing')
      return () => {
        active = false
      }
    }

    const key = `${mode}:${oobCode}`
    if (!actionResults.has(key)) {
      actionResults.set(
        key,
        (async () => {
          try {
            if (mode === 'resetPassword') {
              await verifyFirebasePasswordReset(oobCode)
              return { status: 'reset' as Status, message: '' }
            }
            if (mode === 'verifyEmail' || mode === 'recoverEmail') {
              await applyFirebaseActionCode(oobCode)
              return {
                status: (mode === 'verifyEmail' ? 'verified' : 'recovered') as Status,
                message: '',
              }
            }
            return { status: 'missing' as Status, message: '' }
          } catch (err) {
            const text = err instanceof Error ? err.message : 'This link is invalid or has already been used.'
            return { status: 'error' as Status, message: text }
          }
        })(),
      )
    }

    actionResults.get(key)?.then((result) => {
      show(result.status, result.message)
      if (result.status === 'reset') {
        window.history.replaceState(null, '', '/auth/action')
        return
      }
      sessionStorage.removeItem('nanoapps-email-action')
      window.history.replaceState(null, '', '/auth/action')
    })
    return () => {
      active = false
    }
  }, [link])

  const savePassword = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    try {
      await confirmFirebasePasswordReset(code, password)
      sessionStorage.removeItem('nanoapps-email-action')
      setStatus('reset-done')
    } catch (err: any) {
      setMessage(err.message || 'Could not update the password.')
    } finally {
      setSaving(false)
    }
  }

  const success = status === 'verified' || status === 'recovered' || status === 'reset-done'
  const tone = success ? 'bg-tile-green' : status === 'error' ? 'bg-tile-coral' : 'bg-tile-blue'

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 min-[480px]:px-6 min-[480px]:py-16">
        <div className={`bracket-card w-full max-w-sm px-4 py-6 min-[480px]:px-6 min-[480px]:py-8 ${tone}`}>
          {status === 'working' && (
            <>
              <h1 className="font-display text-2xl font-semibold text-ink">Checking your link</h1>
              <p className="mt-2 text-sm text-ink/70">This takes a moment.</p>
            </>
          )}

          {status === 'verified' && (
            <>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-paper text-tile-green-ink">
                <Check size={22} strokeWidth={2.5} aria-hidden />
              </span>
              <h1 className="mt-4 font-display text-2xl font-semibold text-ink">Your email is verified</h1>
              <p className="mt-2 text-sm text-ink/70">
                The account is ready. Log in with the email and password you registered.
              </p>
              <Link
                to="/login?verified=1"
                className="mt-8 block bg-blue px-4 py-3 text-center text-sm font-medium text-paper transition hover:bg-blueprint"
              >
                Log in
              </Link>
            </>
          )}

          {status === 'recovered' && (
            <>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-paper text-tile-green-ink">
                <Check size={22} strokeWidth={2.5} aria-hidden />
              </span>
              <h1 className="mt-4 font-display text-2xl font-semibold text-ink">Email address restored</h1>
              <p className="mt-2 text-sm text-ink/70">The previous email is back on the account. You can log in.</p>
              <Link
                to="/login"
                className="mt-8 block bg-blue px-4 py-3 text-center text-sm font-medium text-paper transition hover:bg-blueprint"
              >
                Log in
              </Link>
            </>
          )}

          {status === 'reset' && (
            <>
              <h1 className="font-display text-2xl font-semibold text-ink">Set a new password</h1>
              <p className="mt-2 text-sm text-ink/70">Choose a password of at least 6 characters.</p>
              <form onSubmit={savePassword} className="mt-8 flex flex-col gap-4">
                <PasswordField required minLength={6} value={password} onChange={setPassword} />
                {message && <p className="text-sm text-red-600">{message}</p>}
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-blue px-4 py-3 text-sm font-medium text-paper transition hover:bg-blueprint disabled:opacity-60"
                >
                  {saving ? 'Updating…' : 'Update password'}
                </button>
              </form>
            </>
          )}

          {status === 'reset-done' && (
            <>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-paper text-tile-green-ink">
                <Check size={22} strokeWidth={2.5} aria-hidden />
              </span>
              <h1 className="mt-4 font-display text-2xl font-semibold text-ink">Password updated</h1>
              <p className="mt-2 text-sm text-ink/70">You can log in with the new password.</p>
              <Link
                to="/login"
                className="mt-8 block bg-blue px-4 py-3 text-center text-sm font-medium text-paper transition hover:bg-blueprint"
              >
                Log in
              </Link>
            </>
          )}

          {status === 'error' && (
            <>
              <h1 className="font-display text-2xl font-semibold text-ink">This link did not work</h1>
              <p className="mt-2 text-sm text-ink/70">{message}</p>
              <Link
                to="/login"
                className="mt-8 block bg-blue px-4 py-3 text-center text-sm font-medium text-paper transition hover:bg-blueprint"
              >
                Log in
              </Link>
            </>
          )}

          {status === 'missing' && (
            <>
              <h1 className="font-display text-2xl font-semibold text-ink">Open the link in your email</h1>
              <p className="mt-2 text-sm text-ink/70">
                The verification link opens this page. If you already used it, log in.
              </p>
              <Link
                to="/login"
                className="mt-8 block bg-blue px-4 py-3 text-center text-sm font-medium text-paper transition hover:bg-blueprint"
              >
                Log in
              </Link>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
