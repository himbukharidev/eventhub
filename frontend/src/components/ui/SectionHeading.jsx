import { cx } from '../../lib/cx'

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action,
  inverse = false,
  align = 'split',
  className,
}) {
  const centered = align === 'center'

  return (
    <header
      className={cx(
        'section-heading mb-[clamp(2rem,4vw,3.25rem)] flex flex-col gap-5 md:gap-8',
        centered
          ? 'section-heading--center items-center text-center'
          : 'section-heading--split items-start md:flex-row md:items-end md:justify-between',
        inverse && 'section-heading--inverse',
        className,
      )}
    >
      <div
        className={cx(
          'section-heading__lead flex max-w-[740px] flex-col',
          centered && 'items-center',
        )}
      >
        <div className="section-heading__eyebrow mb-4 flex items-center gap-3">
          {index ? (
            <span
              className={cx(
                'section-heading__index rounded-[4px] border px-1.5 py-0.5 text-[0.68rem] font-extrabold leading-none tracking-[0.08em]',
                inverse
                  ? 'border-paper/25 text-paper-muted'
                  : 'border-line text-ink-subtle',
              )}
            >
              {index}
            </span>
          ) : null}
          {eyebrow ? (
            <span className={cx('eyebrow', inverse ? 'eyebrow--inverse' : 'eyebrow--muted')}>
              {eyebrow}
            </span>
          ) : null}
        </div>
        <h2
          className={cx(
            'section-heading__title font-heading text-display-sm leading-[1.03] tracking-tight',
            inverse ? 'text-paper' : 'text-ink',
          )}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cx(
              'section-heading__copy mt-4 max-w-[56ch] text-body leading-relaxed',
              inverse ? 'text-paper-muted' : 'text-ink-muted',
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <div className="section-heading__action shrink-0 pb-1.5">{action}</div>
      ) : null}
    </header>
  )
}
