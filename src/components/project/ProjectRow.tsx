import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import type { Project } from '@/types/content'
import { labels } from '@/utils/format'
import { cn } from '@/utils/cn'
import { getProjectPreviewSources, resolveProjectLiveUrl } from '@/utils/preview'

export type ProjectView = 'list' | 'index'

interface ProjectRowProps {
  project: Project
  view: ProjectView
  /** Only wired up in the compact index view, where there is no inline cover. */
  onHover?: (project: Project | null) => void
}

const workTypeLabel: Record<Project['category'], string> = {
  web: 'Website',
  system: 'System',
  experiment: 'Experiment',
  research: 'Research',
}

function StatusDot({ status }: { status: Project['status'] }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-fg-muted">
      <span
        className={cn('size-1.5 rounded-full', {
          'bg-accent ring-1 ring-fg/20': status === 'live',
          'bg-fg': status === 'in_progress',
          'bg-line': status === 'archived' || status === 'draft',
        })}
        aria-hidden
      />
      {labels.projectStatus[status]}
    </span>
  )
}

function PreviewImage({ sources, title }: { sources: string[]; title: string }) {
  const [index, setIndex] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const src = sources[index]

  if (!src) {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-linear-to-br from-bg-elevated to-bg p-3.5">
        <div className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-fg/20" />
          <span className="size-1.5 rounded-full bg-fg/20" />
          <span className="size-1.5 rounded-full bg-fg/20" />
        </div>
        <span className="truncate font-display text-base text-fg-muted/80">{title}</span>
      </div>
    )
  }

  return (
    <>
      {!loaded ? <div className="skeleton absolute inset-0 rounded-none" aria-hidden /> : null}
      <img
        key={src}
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(false)
          setIndex((current) => current + 1)
        }}
        className={cn(
          'h-full w-full object-cover object-top transition-opacity duration-500',
          loaded ? 'opacity-100' : 'opacity-0',
        )}
      />
    </>
  )
}

function CardThumbnail({ project }: { project: Project }) {
  const sources = useMemo(() => getProjectPreviewSources(project), [project])
  const sourceKey = sources.join('|')

  return (
    <div className="relative h-full w-[42%] max-w-[228px] min-w-[144px] shrink-0 pl-3.5 pt-4 sm:pl-4 sm:pt-5">
      <div className="relative h-full w-full origin-bottom-left -rotate-[3deg] translate-y-1 overflow-hidden rounded-t-[24px] rounded-bl-[22px] bg-bg-elevated shadow-[0_6px_18px_-6px_rgba(0,0,0,0.14)] ring-1 ring-black/6 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:-rotate-[1deg] group-hover:scale-[1.03] motion-reduce:transition-none dark:ring-white/10">
        <PreviewImage key={sourceKey} sources={sources} title={project.title} />
      </div>
    </div>
  )
}

/**
 * Work card styled after the reference image: white rounded card with the tilted cover
 * image peeking from the bottom-left and clean title + external link + subtitle on the right.
 * The compact index view keeps the original editorial row with a cursor preview.
 */
export function ProjectRow({ project, view, onHover }: ProjectRowProps) {
  const href = `/work/${project.slug}`
  const externalUrl = resolveProjectLiveUrl(project)

  if (view === 'index') {
    return (
      <li className="border-b border-line last:border-b-0">
        <Link
          to={href}
          onMouseEnter={() => onHover?.(project)}
          onMouseLeave={() => onHover?.(null)}
          className="group grid grid-cols-[1fr_auto] items-baseline gap-3 py-3 sm:grid-cols-[1fr_4rem_6rem_7rem]"
        >
          <span className="flex min-w-0 items-baseline gap-3">
            <span className="truncate text-sm font-medium group-hover:underline group-hover:underline-offset-4 group-hover:decoration-1">
              {project.title}
            </span>
            <span className="hidden flex-1 border-b border-dotted border-line sm:block" aria-hidden />
          </span>
          <span className="tabular text-xs text-fg-muted">{project.year}</span>
          <span className="text-xs text-fg-muted">{labels.category[project.category]}</span>
          <StatusDot status={project.status} />
        </Link>
      </li>
    )
  }

  return (
    <li>
      <article className="group relative flex h-[138px] items-stretch gap-5 overflow-hidden rounded-[28px] bg-card pr-5 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(0,0,0,0.1),0_2px_6px_rgba(0,0,0,0.04)] sm:h-[156px] sm:gap-8 sm:pr-7 dark:shadow-[0_2px_12px_-2px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.07)] dark:hover:shadow-[0_14px_30px_-10px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.12)]">
        {/* Stretched link to project detail page */}
        <Link
          to={href}
          aria-label={`View ${project.title} details`}
          className="absolute inset-0 z-0 rounded-[28px]"
        />

        <CardThumbnail project={project} />

        <div className="pointer-events-none flex min-w-0 flex-1 flex-col justify-center py-4">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-display text-2xl leading-tight text-fg sm:text-3xl">
              {project.title}
            </h3>
            {externalUrl ? (
              <a
                href={externalUrl}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`Open ${project.title} live site`}
                title={`Visit ${project.title}`}
                className="pointer-events-auto relative z-10 inline-flex shrink-0 items-center justify-center rounded-lg p-1 text-fg/85 transition-all duration-200 hover:scale-110 hover:bg-black/5 hover:text-fg dark:hover:bg-white/10"
              >
                <ExternalLink className="size-4 sm:size-[18px]" strokeWidth={1.75} />
              </a>
            ) : (
              <ExternalLink
                className="size-4 shrink-0 text-fg/80 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg sm:size-[18px]"
                strokeWidth={1.75}
                aria-hidden
              />
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-sm leading-snug text-fg-muted">
            {project.shortDescription.trim() || workTypeLabel[project.category]}
          </p>
        </div>
      </article>
    </li>
  )
}
