import { Link } from 'react-router-dom'
import { priceLabel, productPath } from '../lib/format'
import { categoryForSlug, categoryVars } from '../lib/categories'
import type { CatalogProduct } from '../api/types'

export default function ProductCard(product: CatalogProduct) {
  const kind = product.type === 'desktop' ? 'Desktop app' : 'Web tool'
  const category = categoryForSlug(product.slug)

  return (
    <Link
      to={productPath(product)}
      target="_blank"
      rel="noopener noreferrer"
      className="category-surface bracket-card flex flex-col gap-3 p-6 transition hover:-translate-y-0.5 hover:shadow-md"
      style={categoryVars(product.slug)}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span className="text-xs font-medium" style={{ color: category ? 'var(--category)' : 'var(--color-muted)' }}>
          {category ? category.name : 'General'}
        </span>
        <span className="text-xs text-ink/50">{kind}</span>
      </div>
      <h3 className="font-display text-lg font-semibold break-words text-ink">{product.name}</h3>
      <p className="text-sm leading-relaxed break-words text-ink/70">{product.description}</p>
      <p className="text-xs text-ink/50">{priceLabel(product)}</p>
    </Link>
  )
}
