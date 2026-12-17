import { LayoutList, Rows3, Search, X } from 'lucide-react'
import type { Tag } from '@/types/content'
import { cn } from '@/utils/cn'
import { ViewToggle } from '@/components/common/ViewToggle'
import type { NoteView } from './NoteList'

interface NoteFiltersProps {
  query: string
  onQueryChange: (query: string) => void
  tags: Tag[]
  activeTag: string | null
  onTagChange: (slug: string | null) => void
  view: NoteView
  onViewChange: (view: NoteView) => void
}

const chip = 'inline-flex h-8 items-center rounded-full px-3.5 text-xs transition-colors'

export function NoteFilters({ query, onQueryChange, tags, activeTag, onTagChange, view, onViewChange }: NoteFiltersProps) {
  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center gap-3">
        <label className="relative flex-1">
          <span className="sr-only">Search notes</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search notes"
            className="h-11 w-full rounded-full bg-bg-elevated pl-11 pr-10 text-sm placeholder:text-fg-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-fg-muted hover:text-fg"
              aria-label="Clear search"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </label>

        <ViewToggle
          value={view}
          onChange={onViewChange}
          options={[
            { value: 'list', label: 'List', icon: LayoutList },
            { value: 'index', label: 'Index', icon: Rows3 },
          ]}
        />
      </div>

      {tags.length > 0 ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
          <button
            type="button"
            onClick={() => onTagChange(null)}
            aria-pressed={activeTag === null}
            className={cn(chip, activeTag === null ? 'bg-fg text-bg' : 'bg-bg-elevated text-fg-muted hover:text-fg')}
          >
            All
          </button>
          {tags.map((tag) => {
            const active = tag.slug === activeTag
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => onTagChange(active ? null : tag.slug)}
                aria-pressed={active}
                className={cn(chip, active ? 'bg-fg text-bg' : 'bg-bg-elevated text-fg-muted hover:text-fg')}
              >
                #{tag.slug}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
