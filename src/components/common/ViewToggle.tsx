import type { ComponentType } from 'react'
import { cn } from '@/utils/cn'

interface ViewOption<T extends string> {
  value: T
  label: string
  icon: ComponentType<{ className?: string }>
}

interface ViewToggleProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: ViewOption<T>[]
}

/** Segmented control for switching how a list is shown. Labels hide on small screens; icons stay. */
export function ViewToggle<T extends string>({ value, onChange, options }: ViewToggleProps<T>) {
  return (
    <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-bg-elevated p-1" role="group" aria-label="View">
      {options.map(({ value: option, label, icon: Icon }) => {
        const active = option === value
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            aria-pressed={active}
            aria-label={label}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs transition-colors',
              active ? 'bg-card text-fg' : 'text-fg-muted hover:text-fg',
            )}
          >
            <Icon className="size-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
