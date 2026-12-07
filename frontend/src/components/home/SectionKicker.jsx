import { cx } from '../../lib/cx'

export function SectionKicker({ index, children, inverse = false, className }) {
  return (
    <p
      className={cx(
        'flex items-center gap-3 text-[0.7rem] font-semibold tracking-[0.05em]',
        inverse ? 'text-paper/70' : 'text-ink/70',
        className,
      )}
    >
      <span
        className={cx(
          'font-heading text-[1.35rem] leading-none tracking-[-0.02em]',
          inverse ? 'text-paper/45' : 'text-ink/35',
        )}
      >
        {index}
      </span>
      <span
        aria-hidden="true"
        className={cx('h-px w-8', inverse ? 'bg-paper/25' : 'bg-ink/15')}
      />
      <span>{children}</span>
    </p>
  )
}
