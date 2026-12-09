export default function ProductCardSkeleton() {
  return (
    <div className="bracket-card flex flex-col gap-3 bg-canvas p-6" aria-hidden="true">
      <div className="flex items-center justify-between gap-3">
        <span className="h-3 w-24 animate-pulse bg-line" />
        <span className="h-3 w-16 animate-pulse bg-line" />
      </div>
      <span className="h-5 w-2/3 animate-pulse bg-line" />
      <span className="h-4 w-full animate-pulse bg-line" />
      <span className="h-4 w-4/5 animate-pulse bg-line" />
      <span className="h-3 w-20 animate-pulse bg-line" />
    </div>
  )
}
