import Logo from './Logo'

const linkClass = 'break-words transition-colors hover:text-paper'

export default function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
        <div className="footer-columns grid grid-cols-3 gap-x-2 gap-y-6 sm:gap-x-4 md:gap-10">
          <div className="footer-brand col-span-3 border-b border-paper/10 pb-6 md:border-b-0 md:pb-0">
            <Logo onDark />
            <p className="mt-2 text-sm text-paper/60">Small tools for serious work.</p>
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-semibold text-paper/90 md:text-sm">Product</h4>
            <ul className="mt-2 space-y-1.5 text-xs text-paper/60 md:mt-3 md:space-y-2 md:text-sm">
              <li><a href="/tools" className={linkClass}>Tools</a></li>
              <li><a href="/software" className={linkClass}>Software</a></li>
              <li><a href="/pricing" className={linkClass}>Pricing</a></li>
            </ul>
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-semibold text-paper/90 md:text-sm">Company</h4>
            <ul className="mt-2 space-y-1.5 text-xs text-paper/60 md:mt-3 md:space-y-2 md:text-sm">
              <li><a href="/about" className={linkClass}>About</a></li>
              <li><a href="/contact" className={linkClass}>Contact</a></li>
            </ul>
          </div>
          <div className="footer-legal min-w-0">
            <h4 className="text-xs font-semibold text-paper/90 md:text-sm">Legal</h4>
            <ul className="mt-2 space-y-1.5 text-xs text-paper/60 md:mt-3 md:space-y-2 md:text-sm">
              <li><a href="/privacy-policy" className={linkClass}>Privacy policy</a></li>
              <li><a href="/terms-of-service" className={linkClass}>Terms of service</a></li>
              <li><a href="/refund-policy" className={linkClass}>Refund &amp; cancellation</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-paper/10 pt-4 text-xs text-paper/40 md:mt-10 md:pt-6">
          © 2026 nanoapps.in — All rights reserved.
        </div>
      </div>
    </footer>
  )
}
