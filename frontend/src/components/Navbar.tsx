import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Monitor, Shield, Tag, Wrench, type LucideProps } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

const iconProps: LucideProps = { size: 18, strokeWidth: 2, 'aria-hidden': true }

const links: { to: string; label: string; Icon: ComponentType<LucideProps> }[] = [
  { to: '/tools', label: 'Tools', Icon: Wrench },
  { to: '/software', label: 'Software', Icon: Monitor },
  { to: '/pricing', label: 'Pricing', Icon: Tag },
]

const popupItem =
  'mx-1 flex items-center gap-2.5 whitespace-nowrap rounded-md px-2.5 py-2 text-sm [&_svg]:shrink-0'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const popupRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (open) {
      setShown(true)
      return
    }
    const timer = window.setTimeout(() => {
      setShown(false)
    }, 180)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1025) setOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useLayoutEffect(() => {
    if (!shown) return
    const popup = popupRef.current
    if (!popup) return
    const clamp = () => {
      const margin = 12
      const vw = document.documentElement.clientWidth
      popup.style.right = '0px'
      popup.style.maxWidth = `${Math.max(160, vw - margin * 2)}px`
      let rect = popup.getBoundingClientRect()
      if (rect.right > vw - margin) {
        popup.style.right = `${rect.right - (vw - margin)}px`
        rect = popup.getBoundingClientRect()
      }
      if (rect.left < margin) {
        const current = Number.parseFloat(popup.style.right) || 0
        popup.style.right = `${current - (margin - rect.left)}px`
      }
    }
    clamp()
    window.addEventListener('resize', clamp)
    window.addEventListener('scroll', clamp, true)
    return () => {
      window.removeEventListener('resize', clamp)
      window.removeEventListener('scroll', clamp, true)
    }
  }, [shown])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onPointer = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onPointer)
    }
  }, [open])

  const handleLogout = () => {
    logout()
    setOpen(false)
    navigate('/')
  }

  const itemClass = ({ isActive }: { isActive: boolean }) =>
    `${popupItem} ${isActive ? 'bg-tile-blue font-medium text-ink' : 'text-ink/80 hover:bg-canvas hover:text-ink'}`

  return (
    <header className="relative z-40 border-b border-line bg-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 min-[480px]:px-6 min-[480px]:py-4">
        <Link to="/" className="shrink-0 text-ink" aria-label="nanoapps">
          <Logo className="h-6 min-[400px]:h-7 min-[480px]:h-9" />
        </Link>
        <nav className="desktop-nav hidden items-center gap-8 text-sm text-ink/80">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} className="whitespace-nowrap hover:text-ink">
              {label}
            </Link>
          ))}
          {user && <Link to="/dashboard" className="whitespace-nowrap hover:text-ink">Dashboard</Link>}
          {user?.role === 'admin' && <Link to="/admin" className="whitespace-nowrap hover:text-ink">Admin</Link>}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 min-[400px]:gap-2 min-[480px]:gap-3">
          {user ? (
            <>
              <span className="hidden max-w-[4.5rem] truncate text-sm text-ink/70 sm:inline lg:max-w-none">Hi, {user.name.split(' ')[0]}</span>
              <button
                onClick={handleLogout}
                className="whitespace-nowrap border border-ink px-2 py-1.5 text-xs font-medium text-ink transition hover:border-teal hover:text-teal min-[400px]:px-3 min-[400px]:py-2 min-[400px]:text-sm min-[480px]:px-4"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="whitespace-nowrap text-xs font-medium text-ink/80 hover:text-ink min-[400px]:text-sm">
                Log in
              </Link>
              <Link
                to="/register"
                className="whitespace-nowrap bg-blue px-2 py-1.5 text-xs font-medium text-paper transition hover:bg-blueprint min-[400px]:px-3 min-[400px]:py-2 min-[400px]:text-sm min-[480px]:px-4"
              >
                Get started
              </Link>
            </>
          )}
          <div ref={menuRef} className="mobile-menu relative">
            <button
              ref={buttonRef}
              type="button"
              className="whitespace-nowrap border border-line px-2 py-1.5 text-xs text-ink min-[400px]:px-3 min-[400px]:py-2 min-[400px]:text-sm"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label="Menu"
              onClick={() => setOpen((value) => !value)}
            >
              Menu
            </button>
            {shown && (
              <nav
                ref={popupRef}
                id="mobile-nav"
                data-state={open ? 'open' : 'closed'}
                className="nav-popup absolute right-0 top-full z-50 mt-2 w-max rounded-[14px] border border-line bg-paper py-1 shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-[6px] right-4 h-2.5 w-2.5 rotate-45 border-l border-t border-line bg-paper"
                />
                {links.map(({ to, label, Icon }) => (
                  <NavLink key={to} to={to} onClick={() => setOpen(false)} className={itemClass}>
                    <Icon {...iconProps} />
                    {label}
                  </NavLink>
                ))}
                {user && (
                  <NavLink to="/dashboard" onClick={() => setOpen(false)} className={itemClass}>
                    <LayoutDashboard {...iconProps} />
                    Dashboard
                  </NavLink>
                )}
                {user?.role === 'admin' && (
                  <NavLink to="/admin" onClick={() => setOpen(false)} className={itemClass}>
                    <Shield {...iconProps} />
                    Admin
                  </NavLink>
                )}
              </nav>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
