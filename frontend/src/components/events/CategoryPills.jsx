import { Sparkles } from 'lucide-react'
import { CATEGORIES, CATEGORY_META } from '../../lib/constants'
import { CATEGORY_ICONS } from '../../lib/icons'
import { cx } from '../../lib/cx'

export function CategoryPills({ active = 'ALL', onChange, counts, className }) {
  const items = [{ value: 'ALL', label: 'All events' }, ...CATEGORIES]

  return (
    <div
      className={cx(
        'flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className,
      )}
      role="group"
      aria-label="Filter events by category"
    >
      {items.map((category) => {
        const Glyph =
          category.value === 'ALL'
            ? Sparkles
            : CATEGORY_ICONS[category.value] ?? Sparkles
        const count = counts?.[category.value]
        const isActive = active === category.value

        return (
          <button
            key={category.value}
            type="button"
            className={cx(
              'inline-flex min-h-11 shrink-0 snap-start items-center gap-2 rounded-chip border px-4 py-2.5 text-small font-bold transition-[background-color,border-color,color,transform] duration-200 ease-brand motion-safe:hover:-translate-y-0.5',
              isActive
                ? 'border-ink bg-ink text-paper shadow-card'
                : 'border-ink/15 bg-paper/60 text-ink hover:border-ink/35 hover:bg-ink/5',
            )}
            aria-pressed={isActive}
            onClick={() => onChange(category.value)}
          >
            <Glyph size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>
              {category.value === 'ALL'
                ? category.label
                : CATEGORY_META[category.value]?.label ?? category.label}
            </span>
            {Number.isFinite(count) ? (
              <span
                className={cx(
                  'min-w-5 rounded-chip px-1.5 py-0.5 text-[0.64rem] font-extrabold tabular-nums',
                  isActive ? 'bg-paper/15 text-paper' : 'bg-ink/8 text-ink',
                )}
              >
                {count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
