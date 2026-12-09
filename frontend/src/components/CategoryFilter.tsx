import { categoryList, categoryTheme, type CategoryId } from '../lib/categories'

type CategoryFilterProps = {
  value: CategoryId | 'all'
  onChange: (value: CategoryId | 'all') => void
}

export default function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <div className="category-scroll mt-8 flex max-w-full gap-2" role="tablist" aria-label="Categories">
      <button
        type="button"
        role="tab"
        aria-selected={value === 'all'}
        onClick={() => onChange('all')}
        className={`shrink-0 whitespace-nowrap border px-3 py-2 text-sm font-medium transition ${value === 'all' ? 'border-blue bg-blue-soft text-blue' : 'border-line bg-paper text-ink hover:border-blue'}`}
      >
        All
      </button>
      {categoryList.map((category) => {
        const selected = value === category.id
        return (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(category.id)}
            className="shrink-0 whitespace-nowrap border border-line bg-paper px-3 py-2 text-sm font-medium text-ink transition hover:bg-canvas"
            style={selected ? {
              backgroundColor: categoryTheme[category.id].light,
              color: categoryTheme[category.id].primary,
              borderColor: categoryTheme[category.id].primary,
            } : undefined}
          >
            {category.name}
          </button>
        )
      })}
    </div>
  )
}
