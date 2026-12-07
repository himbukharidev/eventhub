import { Link } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { cx } from '../../lib/cx'

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  icon: Icon,
  iconRight = true,
  loading = false,
  full = false,
  className,
  type = 'button',
  disabled = false,
  ...rest
}) {
  const classes = cx(
    'btn relative inline-flex select-none touch-manipulation items-center justify-center rounded-chip border border-[color:var(--btn-border)] bg-[var(--btn-bg)] text-[color:var(--btn-fg)] font-body font-strong leading-tight whitespace-nowrap transition-[background-color,border-color,color,transform,box-shadow] duration-200 ease-brand motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 disabled:pointer-events-none',
    `btn--${variant}`,
    `btn--${size}`,
    full && 'btn--full',
    loading && 'is-loading',
    className,
  )

  const content = (
    <>
      {loading ? (
        <LoaderCircle className="btn__spinner" size={17} aria-hidden="true" />
      ) : Icon && !iconRight ? (
        <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
      ) : null}
      <span>{children}</span>
      {!loading && Icon && iconRight ? (
        <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
      ) : null}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} aria-busy={loading || undefined} {...rest}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} aria-busy={loading || undefined} {...rest}>
        {content}
      </a>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  )
}
