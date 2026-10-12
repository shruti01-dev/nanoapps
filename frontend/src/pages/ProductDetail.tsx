import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { getDownloadUrl, getProduct } from '../api/products'
import { useAuth } from '../context/AuthContext'
import { priceLabel } from '../lib/format'
import { categoryForSlug, categoryVars } from '../lib/categories'
import type { CatalogProduct } from '../api/types'
import ImageCompressor from '../tools/ImageCompressor'
import DataCleaner from '../tools/DataCleaner'
import { builtinBySlug } from '../tools/builtinTools'

const tools: Record<string, () => ReactNode> = {
  'image-compressor': () => <ImageCompressor />,
  'data-cleaner': () => <DataCleaner />,
  ...Object.fromEntries(Object.entries(builtinBySlug).map(([slug, tool]) => [slug, tool.render])),
}

const detailFeatures: Record<string, string[]> = {
  'focus-timer': [
    'Choose 15, 25, or 45 minutes',
    'Run one timer for one task',
    'Pause or reset when you need to',
    'Opens in the browser, with nothing to install',
  ],
  'bill-splitter': [
    'Enter the bill, a tip, and how many people',
    'See the total and each person’s share',
    'Amounts stay in rupees',
    'Opens in the browser, with nothing to install',
  ],
  'breathing-break': [
    'Follow a calm breathe-in, hold, and breathe-out rhythm',
    'In for 4 seconds, hold for 4, out for 6',
    'Start and stop whenever you need',
    'Opens in the browser, with nothing to install',
  ],
  'unit-converter': [
    'Convert length, weight, and temperature',
    'Switch between metres, miles, kilograms, pounds, and more',
    'The result updates as you type',
    'Opens in the browser, with nothing to install',
  ],
  'image-compressor': [
    'Shrink an image before you send or upload it',
    'Keep the picture on this device',
    'Download the smaller file when you are done',
    'Opens in the browser, with nothing to install',
  ],
  'data-cleaner': [
    'Clean a spreadsheet before you use it',
    'Review the tidied rows on this page',
    'Download the cleaned file when you are done',
    'Opens in the browser, with nothing to install',
  ],
}

function featureList(slug: string, fromApi?: string[]) {
  if (fromApi && fromApi.length > 0) return fromApi
  return detailFeatures[slug] || []
}

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [product, setProduct] = useState<CatalogProduct | null>(null)
  const [hasAccess, setHasAccess] = useState(false)
  const [licenseKey, setLicenseKey] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [platform, setPlatform] = useState('windows')

  useEffect(() => {
    if (!slug) return
    let active = true
    setLoading(true)
    setPlatform('windows')
    getProduct(slug)
      .then(({ data }) => {
        if (!active) return
        setProduct(data.product)
        setHasAccess(data.hasAccess)
        setLicenseKey(data.licenseKey)
        setError('')
      })
      .catch(() => {
        if (!active) return
        if (slug && builtinBySlug[slug]) {
          setProduct(null)
          setError('')
          return
        }
        setError('Product not found.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug, user?.id])

  const buy = () => {
    if (!product) return
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(window.location.pathname)}`)
      return
    }
    if (!product.is_free) navigate(`/payment/${product.slug}`)
  }

  const download = async (nextPlatform: string) => {
    if (!product || !hasAccess) return
    setError('')
    try {
      const { data } = await getDownloadUrl(product.id, nextPlatform)
      const link = document.createElement('a')
      link.href = data.downloadUrl
      link.rel = 'noopener'
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not start download.')
    }
  }

  const builtin = slug ? builtinBySlug[slug] : undefined
  const Tool = product ? tools[product.slug] : undefined
  const features = featureList(product?.slug || slug || '', product?.features)
  const macReady = Boolean(product?.platforms.includes('mac'))
  const canUseTool = Boolean(product && product.type === 'web' && (hasAccess || builtinBySlug[product.slug]))

  const openInstaller = () => {
    if (!product) return
    if (platform === 'mac' && !macReady) return
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(window.location.pathname)}`)
      return
    }
    if (!hasAccess) {
      if (!product.is_free) navigate(`/payment/${product.slug}`)
      return
    }
    download(platform)
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex-1 px-6 py-14">
        <div className="mx-auto max-w-5xl">
          {loading && <p className="text-sm text-ink/60">Loading…</p>}
          {!loading && error && !product && <p className="text-sm text-red-600">{error}</p>}
          {!loading && !product && builtin && (
            <DetailLayout
              kicker="Web tool"
              name={builtin.name}
              description={builtin.summary}
              features={featureList(builtin.slug)}
              slug={builtin.slug}
            >
              <div className="mt-8">{builtin.render()}</div>
            </DetailLayout>
          )}
          {product && (
            <>
              <DetailLayout
                kicker={product.type === 'desktop' ? 'Desktop software' : 'Web tool'}
                name={product.name}
                description={product.description}
                features={features}
                slug={product.slug}
                licenseKey={licenseKey}
                panel={
                  product.type === 'desktop' ? (
                    <InstallerCard
                      name={product.name}
                      slug={product.slug}
                      price={priceLabel(product)}
                      platform={platform}
                      macReady={macReady}
                      locked={!hasAccess}
                      paid={!product.is_free}
                      error={error}
                      onPlatform={setPlatform}
                      onDownload={openInstaller}
                    />
                  ) : (
                    <WebToolCard
                      slug={product.slug}
                      price={priceLabel(product)}
                      locked={!hasAccess && !builtinBySlug[product.slug]}
                      paid={!product.is_free}
                      onOpen={() => {
                        if (!hasAccess && !builtinBySlug[product.slug]) {
                          buy()
                          return
                        }
                        document.getElementById('tool')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }}
                    />
                  )
                }
              />
              {canUseTool && (
                <div id="tool" className="mt-12">
                  {Tool ? <Tool /> : <p className="text-sm text-ink/60">This web tool is not available in the app yet.</p>}
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}

function DetailLayout({
  kicker,
  name,
  description,
  features,
  slug,
  licenseKey,
  panel,
  children,
}: {
  kicker: string
  name: string
  description: string
  features: string[]
  slug: string
  licenseKey?: string | null
  panel?: ReactNode
  children?: ReactNode
}) {
  const category = categoryForSlug(slug)

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)]" style={categoryVars(slug)}>
      <section>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {category && <p className="text-xs font-medium" style={{ color: 'var(--category)' }}>{category.name}</p>}
          <p className="text-xs text-ink/50">{kicker}</p>
        </div>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink">{name}</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/70">{description}</p>
        {features.length > 0 && (
          <ol className="mt-8 border-t border-line">
            {features.map((feature, index) => (
              <li key={feature} className="flex items-start gap-4 border-b border-line py-3.5 text-sm text-ink/80">
                <span className="w-7 shrink-0 pt-0.5 text-xs font-medium tabular-nums" style={{ color: 'var(--category)' }}>{String(index + 1).padStart(2, '0')}</span>
                <span>{feature}</span>
              </li>
            ))}
          </ol>
        )}
        {licenseKey && (
          <p className="mt-4 text-sm text-ink/80">
            License key: <span className="font-medium text-ink">{licenseKey}</span>
          </p>
        )}
        {children}
      </section>
      {panel}
    </div>
  )
}

function InstallerCard({
  name,
  slug,
  price,
  platform,
  macReady,
  locked,
  paid,
  error,
  onPlatform,
  onDownload,
}: {
  name: string
  slug: string
  price: string
  platform: string
  macReady: boolean
  locked: boolean
  paid: boolean
  error: string
  onPlatform: (platform: string) => void
  onDownload: () => void
}) {
  const selectedMac = platform === 'mac'
  const buttonLabel = selectedMac && !macReady
    ? 'Coming soon'
    : locked && paid
      ? 'Pay now'
      : `Download for ${selectedMac ? 'Mac' : 'Windows'}`

  return (
    <aside className="category-surface bracket-card p-6" style={categoryVars(slug)}>
      <p className="text-xs font-medium" style={{ color: 'var(--category)' }}>Installer</p>
      <h2 className="mt-2 font-display text-xl font-semibold text-ink">Choose your system</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/70">
        {paid ? `${price}. Download unlocks after payment.` : `${price}. Sign in to download. The installed app stays on your computer.`}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <PlatformChoice
          label="Windows"
          note="Setup file"
          selected={!selectedMac}
          onClick={() => onPlatform('windows')}
        />
        <PlatformChoice
          label="Mac"
          note={macReady ? 'Setup file' : 'Coming soon'}
          selected={selectedMac && macReady}
          disabled={!macReady}
          onClick={() => macReady && onPlatform('mac')}
        />
      </div>
      <button
        type="button"
        disabled={selectedMac && !macReady}
        onClick={onDownload}
        className="mt-5 w-full bg-blue px-4 py-3 text-sm font-medium text-paper transition hover:bg-blueprint disabled:cursor-not-allowed disabled:bg-paper disabled:text-ink/40"
      >
        {buttonLabel}
      </button>
      {locked && !paid && (
        <p className="mt-3 text-xs text-ink/60">Log in to download this installer.</p>
      )}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <p className="mt-4 text-xs leading-relaxed text-ink/60">
        After install, open {name} from the desktop or Start menu.
      </p>
    </aside>
  )
}

function WebToolCard({
  slug,
  price,
  locked,
  paid,
  onOpen,
}: {
  slug: string
  price: string
  locked: boolean
  paid: boolean
  onOpen: () => void
}) {
  return (
    <aside className="category-surface bracket-card p-6" style={categoryVars(slug)}>
      <p className="text-xs font-medium" style={{ color: 'var(--category)' }}>In the browser</p>
      <h2 className="mt-2 font-display text-xl font-semibold text-ink">Open it here</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/70">
        {paid ? `${price}. This tool unlocks after payment.` : `${price}. Nothing to install. It runs on this page.`}
      </p>
      <button
        type="button"
        onClick={onOpen}
        className="mt-5 w-full bg-blue px-4 py-3 text-sm font-medium text-paper transition hover:bg-blueprint"
      >
        {locked && paid ? 'Pay now' : 'Open this tool'}
      </button>
    </aside>
  )
}

function PlatformChoice({
  label,
  note,
  selected,
  disabled,
  onClick,
}: {
  label: string
  note: string
  selected: boolean
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`border border-line bg-paper px-3 py-3 text-left ${disabled ? 'cursor-default' : ''}`}
      style={selected ? { borderColor: 'var(--category)' } : undefined}
    >
      <span className="block text-sm font-medium text-ink">{label}</span>
      <span className="mt-1 block text-xs" style={{ color: selected ? 'var(--category)' : 'var(--color-muted, #607085)' }}>{note}</span>
    </button>
  )
}
