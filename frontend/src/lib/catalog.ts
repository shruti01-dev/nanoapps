import { useCallback, useEffect, useState } from 'react'
import { getMyProducts, getProduct, getProducts } from '../api/products'
import type { CatalogProduct, Purchase } from '../api/types'

const STALE_MS = 60_000
const CATALOG_KEY = 'nanoapps.catalog.v1'

type CatalogEntry = { products: CatalogProduct[]; fetchedAt: number }

function readStoredCatalog(): CatalogEntry | null {
  try {
    const parsed = JSON.parse(localStorage.getItem(CATALOG_KEY) || 'null') as CatalogEntry | null
    if (!parsed || !Array.isArray(parsed.products) || typeof parsed.fetchedAt !== 'number') return null
    return parsed
  } catch {
    return null
  }
}

function writeStoredCatalog(entry: CatalogEntry) {
  try {
    localStorage.setItem(CATALOG_KEY, JSON.stringify(entry))
  } catch {
    /* The page still works when storage is unavailable. */
  }
}

let catalog: CatalogEntry | null = readStoredCatalog()
let catalogInflight: Promise<CatalogProduct[]> | null = null
let catalogEpoch = 0

const productInflight = new Map<string, Promise<{ product: CatalogProduct; hasAccess: boolean; licenseKey: string | null }>>()

let purchases: { rows: Purchase[]; fetchedAt: number } | null = null
let purchasesInflight: Promise<Purchase[]> | null = null
let purchasesEpoch = 0

export function peekCatalog() {
  return catalog?.products ?? null
}

export function peekProduct(slug: string) {
  return catalog?.products.find((product) => product.slug === slug) ?? null
}

export function invalidateCatalog() {
  catalog = null
  catalogEpoch += 1
  try {
    localStorage.removeItem(CATALOG_KEY)
  } catch {
    /* Ignore storage failures. */
  }
}

export function peekPurchases() {
  return purchases?.rows ?? null
}

export function invalidatePurchases() {
  purchases = null
  purchasesEpoch += 1
}

export function loadProduct(slug: string) {
  const existing = productInflight.get(slug)
  if (existing) return existing
  const request = getProduct(slug)
    .then(({ data }) => data as { product: CatalogProduct; hasAccess: boolean; licenseKey: string | null })
    .finally(() => {
      if (productInflight.get(slug) === request) productInflight.delete(slug)
    })
  productInflight.set(slug, request)
  return request
}

export function loadCatalog(force = false) {
  if (!force && catalog && Date.now() - catalog.fetchedAt < STALE_MS) {
    return Promise.resolve(catalog.products)
  }
  if (!force && catalogInflight) return catalogInflight

  const epoch = catalogEpoch
  const request = getProducts()
    .then(({ data }) => {
      const products = data as CatalogProduct[]
      if (epoch === catalogEpoch) {
        catalog = { products, fetchedAt: Date.now() }
        writeStoredCatalog(catalog)
      }
      return products
    })
    .finally(() => {
      if (catalogInflight === request) catalogInflight = null
    })
  catalogInflight = request
  return request
}

export function loadPurchases(force = false) {
  if (!force && purchases && Date.now() - purchases.fetchedAt < STALE_MS) {
    return Promise.resolve(purchases.rows)
  }
  if (!force && purchasesInflight) return purchasesInflight

  const epoch = purchasesEpoch
  const request = getMyProducts()
    .then(({ data }) => {
      const rows = data as Purchase[]
      if (epoch === purchasesEpoch) purchases = { rows, fetchedAt: Date.now() }
      return rows
    })
    .finally(() => {
      if (purchasesInflight === request) purchasesInflight = null
    })
  purchasesInflight = request
  return request
}

export function useCatalog(type?: 'web' | 'desktop') {
  const [products, setProducts] = useState<CatalogProduct[]>(() => peekCatalog() ?? [])
  const [loading, setLoading] = useState(() => peekCatalog() === null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    const known = peekCatalog()
    const fresh = Boolean(catalog && Date.now() - catalog.fetchedAt < STALE_MS)
    if (attempt === 0 && known && fresh) {
      setProducts(known)
      setLoading(false)
      setError(false)
      return
    }
    if (!known) setLoading(true)
    loadCatalog(attempt > 0)
      .then((rows) => {
        if (!active) return
        setProducts(rows)
        setError(false)
      })
      .catch(() => {
        if (!active) return
        if (!peekCatalog()) setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [attempt])

  const retry = useCallback(() => setAttempt((current) => current + 1), [])
  const visible = type ? products.filter((product) => product.type === type) : products
  return { products: visible, loading: loading && products.length === 0, error, retry }
}
