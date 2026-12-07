import { cx } from '../../lib/cx'

const VARIANTS = {
  soft: 'border-line-soft bg-paper/70 text-ink hover:border-line-strong hover:bg-ink hover:text-paper',
  ghost: 'border-transparent bg-transparent text-ink hover:bg-ink/10',
  paper: 'border-line-soft bg-paper text-ink shadow-hairline hover:border-ink hover:bg-ink hover:text-paper',
}

export function IconButton({ label, icon: Icon, variant = 'soft', className, ...rest }) {
  return (
    <button
      type="button"
      className={cx(
        'icon-button inline-flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-chip border transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-brand active:scale-95 disabled:pointer-events-none disabled:opacity-50 motion-reduce:active:scale-100',
        VARIANTS[variant] ?? VARIANTS.soft,
        className,
      )}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon size={17} strokeWidth={2} aria-hidden="true" />
    </button>
  )
}
