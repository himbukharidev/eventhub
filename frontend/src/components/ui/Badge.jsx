import { cx } from '../../lib/cx'

const VARIANTS = {
  soft: 'border-ink/12 bg-ink/6 text-ink',
  paper: 'border-line-soft bg-paper text-ink shadow-hairline',
  ink: 'border-ink bg-ink text-paper',
  outline: 'border-ink/30 text-ink',
  inverse: 'border-paper/25 bg-paper/10 text-paper',
}

export function Badge({ children, variant = 'soft', icon: Icon, className }) {
  return (
    <span
      className={cx(
        'badge inline-flex w-fit min-h-6 items-center gap-1.5 rounded-chip border px-2.5 py-1 text-caption font-extrabold uppercase leading-none tracking-label whitespace-nowrap',
        VARIANTS[variant] ?? VARIANTS.soft,
        className,
      )}
    >
      {Icon ? <Icon size={12} strokeWidth={2.4} aria-hidden="true" /> : null}
      <span>{children}</span>
    </span>
  )
}
