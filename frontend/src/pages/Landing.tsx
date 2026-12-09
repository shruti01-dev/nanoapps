import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ToolPegboard from '../components/ToolPegboard'
import ProductCard from '../components/ProductCard'
import ProductCardSkeleton from '../components/ProductCardSkeleton'
import { useCatalog } from '../lib/catalog'

const steps = [
  { number: '1', title: 'Create your account', description: 'Register with your email and verify it in one click.', fill: 'bg-tile-teal' },
  { number: '2', title: 'Buy or subscribe', description: 'Pick a one-time purchase or a monthly/yearly plan — pay by UPI, card, or net banking.', fill: 'bg-tile-purple' },
  { number: '3', title: 'Use it from your dashboard', description: 'Launch web tools instantly, or download desktop software with your license attached.', fill: 'bg-tile-coral' },
]

export default function Landing() {
  const { products, loading, error, retry } = useCatalog()
  const featured = products.slice(0, 4)

  return (
    <div className="bg-paper">
      <Navbar />

      {/* Hero */}
      <section className="grid-dots border-b border-line lg:min-h-[90vh]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-14 min-[480px]:px-6 md:grid-cols-2 md:gap-12 md:py-20">
          <div className="min-w-0">
            <h1 className="font-display text-4xl font-semibold leading-tight text-ink md:text-5xl">
              Small tools.
              <br />
              Serious work.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-ink/70">
              One dashboard for every tool you buy, subscribe to, or download —
              PDF utilities, image tools, and desktop software, all in one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <a href="#products" className="bg-ink px-5 py-3 text-sm font-medium text-paper transition hover:bg-blueprint">
                Browse tools
              </a>
              <Link to="/pricing" className="border border-ink px-5 py-3 text-sm font-medium text-ink transition hover:border-teal hover:text-teal">
                See pricing
              </Link>
            </div>
          </div>
          <ToolPegboard />
        </div>
      </section>

      {/* Featured products */}
      <section id="products" className="mx-auto max-w-6xl px-4 py-14 min-[480px]:px-6 md:py-20 lg:min-h-[90vh]">
        <h2 className="font-display text-2xl font-semibold text-ink">Tools people actually use</h2>
        <p className="mt-2 text-sm text-ink/60">
          A growing catalog of focused utilities. No bloated suites — just the tool you need, ready when you need it.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-6 min-[520px]:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }, (_, index) => <ProductCardSkeleton key={index} />)
            : featured.map((product) => <ProductCard key={product.id} {...product} />)}
        </div>
        {error && featured.length === 0 && (
          <p className="mt-8 text-sm text-red-600">
            Could not load products.{' '}
            <button type="button" className="font-medium text-teal underline" onClick={retry}>
              Try again
            </button>
          </p>
        )}
        {!loading && !error && featured.length === 0 && (
          <p className="mt-8 text-sm text-ink/60">
            The catalog is empty right now. Check back after products are added, or{' '}
            <Link to="/contact" className="text-teal">tell us what you need</Link>.
          </p>
        )}
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-y border-line bg-canvas py-14 md:py-20 lg:min-h-[90vh]">
        <div className="mx-auto max-w-6xl px-4 min-[480px]:px-6">
          <h2 className="font-display text-2xl font-semibold text-ink">How it works</h2>
          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className={`relative p-6 pl-16 ${step.fill}`}>
                <span className="font-display absolute left-5 top-5 text-3xl font-semibold text-amber">
                  {step.number}
                </span>
                <h3 className="font-display text-lg font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-14 min-[480px]:px-6 md:py-20 lg:min-h-[90vh]">
        <h2 className="font-display text-2xl font-semibold text-ink">Pay the way that fits the tool</h2>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="bracket-card bg-tile-blue p-6 md:p-8">
            <span className="text-xs font-medium text-teal">Subscription</span>
            <h3 className="mt-2 font-display text-xl font-semibold text-ink">Monthly or yearly</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">
              For web tools you use regularly. Cancel anytime — access ends at the end of your billing period.
            </p>
          </div>
          <div className="bracket-card bg-tile-coral p-6 md:p-8">
            <span className="text-xs font-medium text-amber">One-time purchase</span>
            <h3 className="mt-2 font-display text-xl font-semibold text-ink">Desktop software</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">
              Pay once, own the license, and download future updates from your dashboard.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
