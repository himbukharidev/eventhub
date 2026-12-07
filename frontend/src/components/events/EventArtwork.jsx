import { IMAGE_PATHS } from '../../lib/constants'
import { MEDIA_FLAGS } from '../../lib/media'
import { cx } from '../../lib/cx'
import { PosterArt } from './PosterArt'
import { SmartImage } from './SmartImage'

export function EventArtwork({
  event,
  tone = 'paper',
  className,
  priority = false,
}) {
  const fallback = (
    <PosterArt
      category={event.category}
      title={event.name}
      tone={tone}
      className="event-artwork__poster"
    />
  )

  const src =
    MEDIA_FLAGS.eventImages && event.category
      ? IMAGE_PATHS.category(event.category)
      : null

  return (
    <SmartImage
      src={src}
      alt={`${event.name} poster`}
      fallback={fallback}
      className={cx('event-artwork', className)}
      loading={priority ? 'eager' : 'lazy'}
    />
  )
}
