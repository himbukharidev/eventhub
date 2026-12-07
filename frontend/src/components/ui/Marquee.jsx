import { cx } from '../../lib/cx'

export function Marquee({
  items,
  speed = 38,
  reverse = false,
  variant = 'ink',
  separator = '✦',
  className,
}) {
  const sequence = items?.length ? items : ['EventHub']
  const group = (key) => (
    <div className="marquee__group" key={key} aria-hidden={key > 0 ? 'true' : undefined}>
      {sequence.map((item, index) => (
        <span className="marquee__item" key={`${item}-${index}`}>
          {item}
          <span className="marquee__separator" aria-hidden="true">
            {separator}
          </span>
        </span>
      ))}
    </div>
  )

  return (
    <div
      className={cx('marquee', `marquee--${variant}`, className)}
      style={{
        '--marquee-duration': `${speed}s`,
        '--marquee-direction': reverse ? 'reverse' : 'normal',
      }}
    >
      <div className="marquee__track">
        {group(0)}
        {group(1)}
      </div>
    </div>
  )
}
