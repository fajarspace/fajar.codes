import type { ProjectImage } from '@/types/content'
import { SmartImage } from '@/components/common/SmartImage'

export function ProjectGallery({ images }: { images: ProjectImage[] }) {
  if (images.length === 0) return null
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      {images.map((image, i) => (
        <figure key={image.id} className={i % 3 === 0 ? 'sm:col-span-2' : undefined}>
          <SmartImage src={image.imageUrl} alt={image.caption ?? ''} ratio="auto" wrapperClassName="rounded-[1.25rem]" />
          {image.caption ? <figcaption className="mt-2 text-sm text-fg-muted">{image.caption}</figcaption> : null}
        </figure>
      ))}
    </div>
  )
}
