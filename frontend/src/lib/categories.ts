import type { CSSProperties } from 'react'

export const categoryTheme = {
  productivity: {
    name: 'Productivity',
    primary: '#4169E1',
    light: '#E8EEFF',
  },
  everyday: {
    name: 'Everyday Tools',
    primary: '#E89821',
    light: '#FFF0D9',
  },
  health: {
    name: 'Health & Lifestyle',
    primary: '#D66293',
    light: '#FBE4EE',
  },
  utility: {
    name: 'Utility Tools',
    primary: '#29966F',
    light: '#DDF5E9',
  },
  finance: {
    name: 'Finance & Money',
    primary: '#148A8A',
    light: '#DDF5F5',
  },
  education: {
    name: 'Education & Learning',
    primary: '#8756C7',
    light: '#F0E8FF',
  },
  business: {
    name: 'Work & Business',
    primary: '#D96B43',
    light: '#FFE7DE',
  },
} as const

export type CategoryId = keyof typeof categoryTheme

export const categoryList = (Object.keys(categoryTheme) as CategoryId[]).map((id) => ({
  id,
  ...categoryTheme[id],
}))

const toolCategories: Record<string, CategoryId> = {
  'focus-timer': 'productivity',
  'youtube-downloader': 'everyday',
  'breathing-break': 'health',
  'unit-converter': 'utility',
  'image-compressor': 'utility',
  'data-cleaner': 'utility',
  'bill-splitter': 'finance',
  'pdf-redaction': 'business',
  'ssa-pdf-studio': 'business',
}

export function categoryForSlug(slug: string) {
  const id = toolCategories[slug]
  return id ? { id, ...categoryTheme[id] } : null
}

export function categoryVars(slug: string): CSSProperties {
  const theme = categoryForSlug(slug)
  if (!theme) {
    return { '--category': '#607085', '--category-light': '#f6f8fb' } as CSSProperties
  }
  return { '--category': theme.primary, '--category-light': theme.light } as CSSProperties
}
