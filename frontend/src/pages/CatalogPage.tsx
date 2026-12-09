import { useMemo, useState, type CSSProperties } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import ProductCardSkeleton from '../components/ProductCardSkeleton'
import CategoryFilter from '../components/CategoryFilter'
import { useCatalog } from '../lib/catalog'
import { categoryForSlug, categoryTheme, type CategoryId } from '../lib/categories'

type CatalogPageProps = {
  type: 'web' | 'desktop'
  title: string
  intro: string
}

export default function CatalogPage({ type, title, intro }: CatalogPageProps) {
  const { products, loading, error, retry } = useCatalog(type)
  const [category, setCategory] = useState<CategoryId | 'all'>('all')

  const visible = useMemo(
    () => products.filter((product) => category === 'all' || categoryForSlug(product.slug)?.id === category),
    [products, category],
  )
  const active = category === 'all' ? null : categoryTheme[category]

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-line px-4 py-12 min-[480px]:px-6 min-[480px]:py-16">
          <div className="mx-auto max-w-6xl">
            <h1 className="font-display text-3xl font-semibold break-words text-ink">{title}</h1>
            <p className="mt-2 text-sm text-ink/60">{intro}</p>
            <CategoryFilter value={category} onChange={setCategory} />
          </div>
        </section>
        <section className="min-w-0 px-4 py-10 min-[480px]:px-6 min-[480px]:py-12">
          <div className="mx-auto max-w-6xl">
            {active && (
              <h2 className="mb-6 font-display text-2xl font-semibold" style={{ color: active.primary }}>
                {active.name}
              </h2>
            )}
            {error && (
              <p className="text-sm text-red-600">
                Could not load products.{' '}
                <button type="button" className="font-medium text-teal underline" onClick={retry}>
                  Try again
                </button>
              </p>
            )}
            {!loading && !error && visible.length === 0 && (
              <p
                className={`border border-line px-6 py-8 text-sm text-ink/70 ${active ? 'category-surface' : 'bg-canvas'}`}
                style={active ? { '--category': active.primary, '--category-light': active.light } as CSSProperties : undefined}
              >
                {active ? `Nothing in ${active.name} is listed yet.` : 'Nothing is listed here yet.'}
              </p>
            )}
            <div className="grid grid-cols-1 gap-6 min-[520px]:grid-cols-2 lg:grid-cols-3">
              {loading
                ? Array.from({ length: 6 }, (_, index) => <ProductCardSkeleton key={index} />)
                : visible.map((product) => <ProductCard key={product.id} {...product} />)}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
