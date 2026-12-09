import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { getDownloadUrl } from '../api/products'
import { useAuth } from '../context/AuthContext'
import { priceLabel } from '../lib/format'
import { loadProduct, peekProduct } from '../lib/catalog'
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
  const [product, setProduct] = useState<CatalogProduct | null>(() => (slug ? peekProduct(slug) : null))
  const [hasAccess, setHasAccess] = useState(false)
  const [accessReady, setAccessReady] = useState(false)
  const [licenseKey, setLicenseKey] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(() => !(slug && peekProduct(slug)))
  const [platform, setPlatform] = useState('windows')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!slug) return
    let active = true
    const known = peekProduct(slug)
    if (known) setProduct(known)
    setAccessReady(false)
    setLoading(!known && !builtinBySlug[slug])
    setPlatform('windows')
    loadProduct(slug)
      .then((data) => {
        if (!active) return
        setProduct(data.product)
        setHasAccess(data.hasAccess)
        setLicenseKey(data.licenseKey)
        setAccessReady(true)
        setError('')
      })
      .catch(() => {
        if (!active) return
        if (slug && builtinBySlug[slug]) {
          setProduct(null)
          setError('')
          return
        }
        if (!peekProduct(slug)) setError('Product not found.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug, user?.id, attempt])

  const displayed = product?.slug === slug ? product : null
  const pendingAccess = Boolean(user) && !accessReady
  const builtin = slug ? builtinBySlug[slug] : undefined
  const Tool = displayed ? tools[displayed.slug] : undefined
  const features = featureList(displayed?.slug || slug || '', displayed?.features)
  const macReady = Boolean(displayed?.platforms.includes('mac'))
  const canUseTool = Boolean(displayed && displayed.type === 'web' && (hasAccess || builtinBySlug[displayed.slug]))

  const buy = () => {
    if (!displayed || pendingAccess) return
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(window.location.pathname)}`)
      return
    }
    if (!displayed.is_free) navigate(`/payment/${displayed.slug}`)
  }

  const download = async (nextPlatform: string) => {
    if (!displayed || !hasAccess) return
    setError('')
    try {
      const { data } = await getDownloadUrl(displayed.id, nextPlatform)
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

  const openInstaller = () => {
    if (!displayed) return
    if (platform === 'mac' && !macReady) return
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(window.location.pathname)}`)
      return
    }
    if (!hasAccess) {
      if (!displayed.is_free) navigate(`/payment/${displayed.slug}`)
      return
    }
    download(platform)
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex-1 px-4 py-10 min-[480px]:px-6 min-[480px]:py-14">
        <div className="mx-auto min-w-0 max-w-5xl">
          {loading && !displayed && <DetailSkeleton />}
          {!loading && error && !displayed && (
            <p className="text-sm text-red-600">
              {error}{' '}
              <button type="button" className="font-medium text-teal underline" onClick={() => setAttempt((current) => current + 1)}>
                Try again
              </button>
            </p>
          )}
          {!loading && !displayed && builtin && (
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
          {displayed && (
            <>
              <DetailLayout
                kicker={displayed.type === 'desktop' ? 'Desktop software' : 'Web tool'}
                name={displayed.name}
                description={displayed.description}
                features={features}
                slug={displayed.slug}
                licenseKey={licenseKey}
                panel={
                  displayed.type === 'desktop' ? (
                    <InstallerCard
                      name={displayed.name}
                      slug={displayed.slug}
                      price={priceLabel(displayed)}
                      platform={platform}
                      macReady={macReady}
                      locked={!hasAccess}
                      paid={!displayed.is_free}
                      pending={pendingAccess}
                      error={error}
                      onPlatform={setPlatform}
                      onDownload={openInstaller}
                    />
                  ) : (
                    <WebToolCard
                      slug={displayed.slug}
                      price={priceLabel(displayed)}
                      locked={!hasAccess && !builtinBySlug[displayed.slug]}
                      paid={!displayed.is_free}
                      pending={pendingAccess}
                      onOpen={() => {
                        if (pendingAccess) return
                        if (!hasAccess && !builtinBySlug[displayed.slug]) {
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

function DetailSkeleton() {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)]" aria-hidden="true">
      <div>
        <span className="block h-3 w-24 animate-pulse bg-line" />
        <span className="mt-3 block h-8 w-2/3 animate-pulse bg-line" />
        <span className="mt-4 block h-4 w-full animate-pulse bg-line" />
        <span className="mt-2 block h-4 w-5/6 animate-pulse bg-line" />
      </div>
      <div className="bracket-card bg-canvas p-4 min-[480px]:p-6">
        <span className="block h-3 w-20 animate-pulse bg-line" />
        <span className="mt-3 block h-6 w-1/2 animate-pulse bg-line" />
        <span className="mt-4 block h-10 w-full animate-pulse bg-line" />
      </div>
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
      <section className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {category && <p className="text-xs font-medium" style={{ color: 'var(--category)' }}>{category.name}</p>}
          <p className="text-xs text-ink/50">{kicker}</p>
        </div>
        <h1 className="mt-2 font-display text-3xl font-semibold break-words text-ink">{name}</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink/70">{description}</p>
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
            License key: <span className="font-medium break-all text-ink">{licenseKey}</span>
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
  pending,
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
  pending: boolean
  error: string
  onPlatform: (platform: string) => void
  onDownload: () => void
}) {
  const selectedMac = platform === 'mac'
  const buttonLabel = pending
    ? `Download for ${selectedMac ? 'Mac' : 'Windows'}`
    : selectedMac && !macReady
      ? 'Coming soon'
      : locked && paid
        ? 'Pay now'
        : `Download for ${selectedMac ? 'Mac' : 'Windows'}`

  return (
    <aside className="category-surface bracket-card min-w-0 p-4 min-[480px]:p-6" style={categoryVars(slug)}>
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
        disabled={pending || (selectedMac && !macReady)}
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
  pending,
  onOpen,
}: {
  slug: string
  price: string
  locked: boolean
  paid: boolean
  pending: boolean
  onOpen: () => void
}) {
  return (
    <aside className="category-surface bracket-card min-w-0 p-4 min-[480px]:p-6" style={categoryVars(slug)}>
      <p className="text-xs font-medium" style={{ color: 'var(--category)' }}>In the browser</p>
      <h2 className="mt-2 font-display text-xl font-semibold text-ink">Open it here</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/70">
        {paid ? `${price}. This tool unlocks after payment.` : `${price}. Nothing to install. It runs on this page.`}
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={onOpen}
        className="mt-5 w-full bg-blue px-4 py-3 text-sm font-medium text-paper transition hover:bg-blueprint disabled:cursor-not-allowed disabled:bg-paper disabled:text-ink/40"
      >
        {pending || !(locked && paid) ? 'Open this tool' : 'Pay now'}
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
