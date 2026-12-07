import { cx } from '../../lib/cx'

export function LogoMark({ className }) {
  return (
    <svg
      className={cx('logo-mark', className)}
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className="logo-mark__ticket"
        d="M5 13.5A4.5 4.5 0 0 1 9.5 9h21a4.5 4.5 0 0 1 4.5 4.5v4.1a4.4 4.4 0 0 0 0 8.8v4.1a4.5 4.5 0 0 1-4.5 4.5h-21A4.5 4.5 0 0 1 5 30.5v-4.1a4.4 4.4 0 0 0 0-8.8v-4.1Z"
      />
      <path
        className="logo-mark__line"
        d="M20 12.5v17"
        strokeDasharray="2 3.4"
        strokeLinecap="round"
      />
      <circle className="logo-mark__cutout" cx="20" cy="21" r="2.4" />
    </svg>
  )
}

export function Logo({ inverse = false, compact = false, className }) {
  return (
    <span className={cx('logo', inverse && 'logo--inverse', compact && 'logo--compact', className)}>
      <LogoMark />
      <span className="logo__text">
        EventHub<span className="logo__dot">.</span>
      </span>
    </span>
  )
}
