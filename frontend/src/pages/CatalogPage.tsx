import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import CategoryFilter from '../components/CategoryFilter'
import { getProducts } from '../api/products'
import { categoryForSlug, categoryTheme, type CategoryId } from '../lib/categories'
import type { CatalogProduct } from '../api/types'

type CatalogPageProps = {
  type: 'web' | 'desktop'
  title: string
  intro: string
}

export default function CatalogPage({ type, title, intro }: CatalogPageProps) {
  const [products, setProducts] = useState<CatalogProduct[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState<CategoryId | 'all'>('all')

  useEffect(() => {
    getProducts({ type })
      .then(({ data }) => setProducts(data))
      .catch(() => setError('Could not load products.'))
      .finally(() => setLoading(false))
  }, [type])

  const visible = useMemo(
    () => products.filter((product) => category === 'all' || categoryForSlug(product.slug)?.id === category),
    [products, category],
  )
  const active = category === 'all' ? null : categoryTheme[category]

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-line px-6 py-16">
          <div className="mx-auto max-w-6xl">
            <h1 className="font-display text-3xl font-semibold text-ink">{title}</h1>
            <p className="mt-2 max-w-lg text-sm text-ink/60">{intro}</p>
            <CategoryFilter value={category} onChange={setCategory} />
          </div>
        </section>
        <section className="px-6 py-12">
          <div className="mx-auto max-w-6xl">
            {active && (
              <h2 className="mb-6 font-display text-2xl font-semibold" style={{ color: active.primary }}>
                {active.name}
              </h2>
            )}
            {loading && <p className="text-sm text-ink/60">Loading…</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            {!loading && !error && visible.length === 0 && (
              <p
                className={`border border-line px-6 py-8 text-sm text-ink/70 ${active ? 'category-surface' : 'bg-canvas'}`}
                style={active ? { '--category': active.primary, '--category-light': active.light } as CSSProperties : undefined}
              >
                {active ? `Nothing in ${active.name} is listed yet.` : 'Nothing is listed here yet.'}
              </p>
            )}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((product) => (
                <ProductCard key={product.id} {...product} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
