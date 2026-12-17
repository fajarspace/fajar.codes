import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface SectionHeadingProps {
  label: string
  /** Optional one-line description under the heading. */
  title?: ReactNode
  aside?: ReactNode
  className?: string
}

/** Section heading (h2) under a hairline rule, with an optional description and a right-aligned aside. */
export function SectionHeading({ label, title, aside, className }: SectionHeadingProps) {
  return (
    <header className={cn('mb-6 border-t border-line pt-5', className)}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="type-heading">{label}</h2>
        {aside ? <div className="text-sm text-fg-muted">{aside}</div> : null}
      </div>
      {title ? <p className="mt-2 max-w-2xl text-fg-muted">{title}</p> : null}
    </header>
  )
}
