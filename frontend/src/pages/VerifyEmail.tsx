import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { verifyEmailRequest } from '../api/auth'

export default function VerifyEmail() {
  const { token } = useParams()
  const [message, setMessage] = useState('This takes a moment.')
  const [ok, setOk] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!token) {
      setFailed(true)
      setMessage('This verification link is invalid.')
      return
    }
    verifyEmailRequest(token)
      .then(() => {
        setOk(true)
        setMessage('The account is ready. Log in with the email and password you registered.')
      })
      .catch((err) => {
        setFailed(true)
        setMessage(err.response?.data?.message || 'This verification link is invalid.')
      })
  }, [token])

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
          {ok && (
            <Link
              to="/login?verified=1"
              className="mt-8 block bg-blue px-4 py-3 text-center text-sm font-medium text-paper transition hover:bg-blueprint"
            >
              Log in
            </Link>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
