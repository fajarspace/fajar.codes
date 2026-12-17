import { LayoutList, Rows3 } from 'lucide-react'
import { projectCategories } from '@/constants/site'
import type { ProjectCategory } from '@/types/content'
import { cn } from '@/utils/cn'
import { ViewToggle } from '@/components/common/ViewToggle'
import type { ProjectView } from './ProjectRow'

export type CategoryFilter = ProjectCategory | 'all'

interface ProjectFiltersProps {
  category: CategoryFilter
  onCategoryChange: (category: CategoryFilter) => void
  view: ProjectView
  onViewChange: (view: ProjectView) => void
  counts: Record<CategoryFilter, number>
}

export function ProjectFilters({ category, onCategoryChange, view, onViewChange, counts }: ProjectFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
      <div role="tablist" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {projectCategories.map((item) => {
          const active = item.value === category
          return (
            <button
              key={item.value}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => onCategoryChange(item.value)}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm transition-colors',
                active ? 'bg-fg text-bg' : 'bg-bg-elevated text-fg-muted hover:text-fg',
              )}
            >
              {item.label}
              <span className={cn('tabular text-xs', active ? 'text-bg/65' : 'text-fg-muted')}>{counts[item.value]}</span>
            </button>
          )
        })}
      </div>

      <ViewToggle
        value={view}
        onChange={onViewChange}
        options={[
          { value: 'list', label: 'List', icon: LayoutList },
          { value: 'index', label: 'Index', icon: Rows3 },
        ]}
      />
    </div>
  )
}
