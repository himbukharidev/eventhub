import { cx } from '../../lib/cx'

const VARIANTS = {
  card: 'border border-dashed border-line bg-ink/3',
  plain: '',
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  variant = 'card',
  className,
}) {
  return (
    <div
      className={cx(
        'empty-state flex flex-col items-center rounded-panel py-[clamp(2.5rem,6vw,4.5rem)] text-center',
        variant === 'plain' ? 'px-0' : 'px-6',
        `empty-state--${variant}`,
        VARIANTS[variant] ?? VARIANTS.card,
        className,
      )}
    >
      {Icon ? (
        <span
          className="empty-state__icon mb-4 grid h-[54px] w-[54px] place-items-center rounded-full bg-ink text-paper"
          aria-hidden="true"
        >
          <Icon size={22} strokeWidth={1.9} />
        </span>
      ) : null}
      <h3 className="empty-state__title font-heading text-title-sm text-ink">{title}</h3>
      {description ? (
        <p className="empty-state__copy mt-2.5 max-w-[48ch] text-small leading-relaxed text-ink-muted">
          {description}
        </p>
      ) : null}
      {action ? (
        <div className="empty-state__action mt-5 flex flex-wrap justify-center gap-2.5">
          {action}
        </div>
      ) : null}
    </div>
  )
}
