import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import { cx } from '../../lib/cx'

const ICONS = {
  error: CircleAlert,
  success: CircleCheck,
  info: Info,
}

const VARIANTS = {
  error: 'border-ink/25 bg-ink/6',
  success: 'border-ink/20 border-dashed bg-ink/4',
  info: 'border-line border-dashed bg-ink/3',
}

export function InlineAlert({ variant = 'error', title, children, className }) {
  const Icon = ICONS[variant] ?? Info

  return (
    <div
      className={cx(
        'inline-alert flex items-start gap-2.5 rounded-control border p-3.5 text-small leading-relaxed text-ink',
        VARIANTS[variant] ?? VARIANTS.info,
        className,
      )}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      <Icon className="mt-px shrink-0" size={17} strokeWidth={2.2} aria-hidden="true" />
      <div className="inline-alert__body">
        {title ? <p className="inline-alert__title mb-0.5 font-extrabold">{title}</p> : null}
        {children ? (
          <div className="inline-alert__text text-ink-muted">{children}</div>
        ) : null}
      </div>
    </div>
  )
}
