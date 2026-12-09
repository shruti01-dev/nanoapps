import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { supabaseSessionRequest } from '../api/auth'
import { useAuth } from '../context/AuthContext'

export default function AuthConfirm() {
  const { acceptSession } = useAuth()
  const [link] = useState(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const fromHash = params.get('access_token') || ''
    const accessToken = fromHash || sessionStorage.getItem('nanoapps-confirm-token') || ''
    if (accessToken) sessionStorage.setItem('nanoapps-confirm-token', accessToken)
    return { accessToken, errorText: params.get('error_description') || '' }
  })
  const [message, setMessage] = useState('This takes a moment.')
  const [ok, setOk] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (link.accessToken || link.errorText) {
      window.history.replaceState(null, '', window.location.pathname)
    }
    if (link.errorText) {
      setFailed(true)
      setMessage(decodeURIComponent(link.errorText.replace(/\+/g, ' ')))
      return
    }
    if (!link.accessToken) {
      setFailed(true)
      setMessage('Open the verification link from your email. If you already opened it, log in.')
      return
    }

    let active = true
    supabaseSessionRequest(link.accessToken)
      .then(({ data }) => {
        if (!active) return
        sessionStorage.removeItem('nanoapps-confirm-token')
        acceptSession(data.token, data.user)
        setOk(true)
        setMessage('The account is ready. Your dashboard, purchases, and downloads are open.')
      })
      .catch((err) => {
        if (!active) return
        setFailed(true)
        setMessage(err.response?.data?.message || 'This verification link is invalid.')
      })
    return () => {
      active = false
    }
  }, [acceptSession, link])

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 min-[480px]:px-6 min-[480px]:py-16">
        <div className={`bracket-card w-full max-w-sm px-4 py-6 min-[480px]:px-6 min-[480px]:py-8 ${ok ? 'bg-tile-green' : failed ? 'bg-tile-coral' : 'bg-tile-purple'}`}>
          {ok && (
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-paper text-tile-green-ink">
              <Check size={22} strokeWidth={2.5} aria-hidden />
            </span>
          )}
          <h1 className={`font-display text-2xl font-semibold text-ink ${ok ? 'mt-4' : ''}`}>
            {ok ? 'Your email is verified' : failed ? 'This link did not work' : 'Verifying your email'}
          </h1>
          <p className="mt-2 text-sm text-ink/70">{message}</p>
          {(ok || failed) && (
            <Link
              to={ok ? '/dashboard' : '/login'}
              className="mt-8 block bg-blue px-4 py-3 text-center text-sm font-medium text-paper transition hover:bg-blueprint"
            >
              {ok ? 'Go to your dashboard' : 'Log in'}
            </Link>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
