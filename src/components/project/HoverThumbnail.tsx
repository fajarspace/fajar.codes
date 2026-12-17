import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'
import type { Project } from '@/types/content'
import { getProjectPreviewSources } from '@/utils/preview'

interface HoverThumbnailProps {
  project: Project | null
}

function HoverPreviewImage({ sources }: { sources: string[] }) {
  const [index, setIndex] = useState(0)
  const src = sources[index]
  if (!src) return null

  return (
    <img
      key={src}
      src={src}
      alt=""
      className="h-full w-full object-cover object-top"
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setIndex((current) => current + 1)}
    />
  )
}

/**
 * A small live preview that trails the cursor while a project row is hovered.
 * Rendered once per list; positioned with motion values so it never causes layout.
 */
export function HoverThumbnail({ project }: HoverThumbnailProps) {
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 400, damping: 40, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 400, damping: 40, mass: 0.6 })

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      x.set(event.clientX + 24)
      y.set(event.clientY - 90)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [x, y])

  const sources = project ? getProjectPreviewSources(project) : []

  return (
    <AnimatePresence>
      {project && sources.length > 0 ? (
        <motion.div
          key={project.id}
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-30 hidden w-64 overflow-hidden border border-line bg-bg-elevated lg:block"
          style={{ x: reduced ? x : sx, y: reduced ? y : sy, aspectRatio: '16 / 10' }}
          initial={reduced ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduced ? undefined : { opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          <HoverPreviewImage key={sources.join('|')} sources={sources} />
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
