import { CATEGORY_META } from '../../lib/constants'
import { cx } from '../../lib/cx'

function seedFromString(value = '') {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return hash
}

/**
 * A two-colour poster system used wherever campaign photography has not been
 * supplied yet. Art direction changes by category and keeps every card feeling
 * editorial rather than "empty image placeholder".
 */
export function PosterArt({ category = 'OTHER', title = '', tone = 'paper', className }) {
  const meta = CATEGORY_META[category]
  const seed = seedFromString(`${category}-${title}`)
  const initial = (title.trim()[0] || meta?.singular?.[0] || 'E').toUpperCase()
  const rotation = (seed % 24) - 12
  const shift = seed % 34

  return (
    <div
      className={cx(
        'poster-art',
        `poster-art--${String(category).toLowerCase()}`,
        `poster-art--${tone}`,
        className,
      )}
      style={{
        '--poster-rotate': `${rotation}deg`,
        '--poster-shift': `${shift}px`,
      }}
      aria-hidden="true"
    >
      <span className="poster-art__grain" />
      <span className="poster-art__shape poster-art__shape--one" />
      <span className="poster-art__shape poster-art__shape--two" />
      <span className="poster-art__ring" />
      <span className="poster-art__meta">EventHub presents</span>
      <span className="poster-art__letter">{initial}</span>
      <span className="poster-art__category">{meta?.label ?? 'Gathering'}</span>
      <span className="poster-art__rule" />
    </div>
  )
}
