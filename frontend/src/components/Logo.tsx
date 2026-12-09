import logo from '../assets/logo.png'
import logoOnDark from '../assets/logo-on-dark.png'

type LogoProps = {
  className?: string
  onDark?: boolean
}

export default function Logo({ className = '', onDark = false }: LogoProps) {
  return (
    <img
      src={onDark ? logoOnDark : logo}
      alt="nanoapps"
      className={`w-auto shrink-0 ${className || 'h-9'}`}
    />
  )
}
