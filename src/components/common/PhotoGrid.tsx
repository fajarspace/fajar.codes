import { useMemo, useState } from 'react'
import { useElementWidth } from '@/hooks/useElementWidth'
import type { GalleryPhoto } from '@/types/content'
import { cn } from '@/utils/cn'
import { justifiedLayout } from '@/utils/justified-layout'

const GAP = 4
const FALLBACK_RATIO = 4 / 5
const SKELETON_RATIOS = [3 / 4, 4 / 3, 4 / 3, 4 / 3, 4 / 3, 4 / 3, 4 / 3, 3 / 4, 4 / 3, 4 / 3]

/** Rows of roughly 355px on a desktop, 180px on a phone: big enough that a desktop wall wraps into rows instead of one long strip. */
function targetRowHeight(width: number): number {
  return Math.min(400, Math.max(180, width * 0.3))
}

function useJustifiedLayout(ratios: number[]) {
  const [ref, width] = useElementWidth<HTMLUListElement>()
  const layout = useMemo(() => justifiedLayout(ratios, { width, targetHeight: targetRowHeight(width), gap: GAP }), [ratios, width])
  return { ref, layout }
}

interface PhotoGridProps {
  photos: GalleryPhoto[]
  onOpen?: (index: number) => void
  className?: string
}

/**
 * Justified photo wall, Google Photos style. Boxes are computed from the stored dimensions, so nothing
 * shifts while loading; photos without stored dimensions are measured once they load.
 */
export function PhotoGrid({ photos, onOpen, className }: PhotoGridProps) {
  const [measured, setMeasured] = useState<Record<string, number>>({})
  const ratios = useMemo(
    () => photos.map((photo) => (photo.width && photo.height ? photo.width / photo.height : (measured[photo.id] ?? FALLBACK_RATIO))),
    [photos, measured],
  )
  const { ref, layout } = useJustifiedLayout(ratios)

  return (
    <ul ref={ref} className={cn('relative', className)} style={{ height: layout.height }}>
      {photos.map((photo, i) => {
        const box = layout.boxes[i]
        if (!box) return null
        const hasDimensions = Boolean(photo.width && photo.height)
        return (
          <li key={photo.id} className="absolute has-[:focus-visible]:z-10" style={box}>
            <button
              type="button"
              onClick={() => onOpen?.(i)}
              className="group relative block size-full overflow-hidden bg-bg-elevated text-left"
              aria-label={`Open ${photo.title || 'photo'}`}
            >
              <img
                src={photo.imageUrl}
                alt={photo.title}
                loading={i < 8 || !hasDimensions ? 'eager' : 'lazy'}
                decoding="async"
                onLoad={(event) => {
                  const { naturalWidth, naturalHeight } = event.currentTarget
                  if (hasDimensions || !naturalWidth || !naturalHeight) return
                  setMeasured((current) => ({ ...current, [photo.id]: naturalWidth / naturalHeight }))
                }}
                className="size-full object-cover"
              />
              {photo.title ? (
                <span className="absolute inset-x-0 bottom-0 truncate bg-linear-to-t from-black/55 to-transparent px-2 pb-2 pt-8 text-xs text-white">
                  {photo.title}
                </span>
              ) : null}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Placeholder wall with the same geometry as the real one. */
export function PhotoGridSkeleton() {
  const { ref, layout } = useJustifiedLayout(SKELETON_RATIOS)

  return (
    <ul ref={ref} className="relative" style={{ height: layout.height }} aria-busy="true" aria-label="Loading photos">
      {layout.boxes.map((box, i) => (
        <li key={i} className="absolute" style={box} aria-hidden>
          <div className="skeleton size-full rounded-none" />
        </li>
      ))}
    </ul>
  )
}
