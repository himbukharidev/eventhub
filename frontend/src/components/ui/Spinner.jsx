import { cx } from '../../lib/cx'

export function Spinner({ size = 18, className, label = 'Loading' }) {
  return (
    <span
      className={cx(
        'spinner inline-block shrink-0 animate-spin rounded-full border-2 border-ink/20 border-t-ink',
        className,
      )}
      style={{ width: size, height: size }}
      role="status"
      aria-label={label}
    />
  )
}
