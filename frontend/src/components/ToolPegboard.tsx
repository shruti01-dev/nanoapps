import type { CSSProperties } from 'react'
import pdfArt from '../assets/tile-pdf.jpg'
import imgArt from '../assets/tile-img.jpg'
import csvArt from '../assets/tile-csv.jpg'
import zipArt from '../assets/tile-zip.jpg'
import { categoryTheme, type CategoryId } from '../lib/categories'

const tiles: { code: string; label: string; image: string; rotate: string; offset: string; category: CategoryId }[] = [
  { code: 'PDF', label: 'Redactor', image: pdfArt, rotate: '-rotate-2', offset: 'mt-0', category: 'business' },
  { code: 'IMG', label: 'Compressor', image: imgArt, rotate: 'rotate-1', offset: 'mt-6', category: 'everyday' },
  { code: 'CSV', label: 'Cleaner', image: csvArt, rotate: 'rotate-2', offset: 'mt-2', category: 'utility' },
  { code: 'ZIP', label: 'Batch tool', image: zipArt, rotate: '-rotate-1', offset: 'mt-8', category: 'productivity' },
]

export default function ToolPegboard() {
  return (
    <div className="@container w-full min-w-0 overflow-x-clip">
      <div className="grid-dots relative grid grid-cols-2 gap-5 rounded-sm p-8 @max-[448px]:gap-2 @max-[448px]:p-3 @max-[300px]:gap-1.5 @max-[300px]:p-2">
      {tiles.map((tile, index) => {
        const theme = categoryTheme[tile.category]
        return (
          <div key={tile.code} className={`peg-tile peg-tile-${index + 1} min-w-0`}>
            <div
              className={`category-surface bracket-card ${tile.rotate} ${tile.offset} flex h-28 items-center gap-3 p-3 shadow-sm @max-[448px]:h-auto @max-[448px]:min-h-[4.5rem] @max-[448px]:gap-2 @max-[448px]:p-2 @max-[300px]:gap-1.5 @max-[300px]:p-1.5`}
              style={{ '--category': theme.primary, '--category-light': theme.light } as CSSProperties}
            >
              <img src={tile.image} alt="" className="h-16 w-16 shrink-0 rounded-sm object-cover @max-[448px]:h-10 @max-[448px]:w-10 @max-[300px]:h-8 @max-[300px]:w-8" />
              <div className="flex h-full min-w-0 flex-col justify-between">
                <span className="font-display text-xs font-semibold" style={{ color: theme.primary }}>{tile.code}</span>
                <span className="text-sm leading-tight text-ink/70 @max-[448px]:text-xs">{tile.label}</span>
              </div>
            </div>
          </div>
        )
      })}
      </div>
    </div>
  )
}
