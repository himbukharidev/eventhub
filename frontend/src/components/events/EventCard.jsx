import { memo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock, MapPin, Sparkles } from 'lucide-react'
import { CATEGORY_META } from '../../lib/constants'
import { CATEGORY_ICONS } from '../../lib/icons'
import {
  formatDay,
  formatLongDate,
  formatMonth,
  formatPrice,
  formatTime,
  isPast,
} from '../../lib/format'
import { usePrefetchEvent } from '../../hooks/useEvents'
import { Badge } from '../ui/Badge'
import { EventArtwork } from './EventArtwork'
import { cx } from '../../lib/cx'

export const EventCard = memo(function EventCard({ event, index = 0 }) {
  const prefetchEvent = usePrefetchEvent()
  const meta = CATEGORY_META[event.category]
  const CategoryGlyph = CATEGORY_ICONS[event.category] ?? Sparkles
  const ended = isPast(event.startTime)
  const tone = index % 3 === 1 ? 'ink' : 'paper'

  return (
    <article
      className={cx('page-enter group h-full min-w-0', ended && 'opacity-90')}
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
    >
      <Link
        to={`/events/${event.id}`}
        className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-ink/15 bg-card text-ink shadow-hairline transition-[transform,border-color,box-shadow] duration-500 ease-brand motion-safe:hover:-translate-y-1.5 hover:border-ink/30 hover:shadow-raised focus-visible:-translate-y-1.5"
        onPointerEnter={() => prefetchEvent(event.id)}
        onFocus={() => prefetchEvent(event.id)}
      >
        <div className="relative aspect-[4/5] overflow-hidden border-b border-ink/10 bg-surface-2">
          <EventArtwork
            event={event}
            tone={tone}
            className="absolute inset-0 transition-transform duration-700 ease-brand motion-safe:group-hover:scale-[1.035] motion-safe:group-focus-visible:scale-[1.035]"
          />
          <span
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/35 to-transparent opacity-70"
            aria-hidden="true"
          />

          <time
            dateTime={event.startTime}
            className="sr-only"
          >
            {formatLongDate(event.startTime)}
          </time>

          <span
            className="absolute top-4 right-4 z-10 flex min-w-[58px] flex-col items-center justify-center rounded-chip border border-ink/10 bg-paper px-3 py-2 text-ink shadow-card"
            aria-hidden="true"
          >
            <span className="font-heading text-[1.65rem] leading-none">
              {formatDay(event.startTime)}
            </span>
            <span className="mt-1 text-[0.54rem] font-extrabold tracking-[0.14em] uppercase opacity-70">
              {formatMonth(event.startTime)}
            </span>
          </span>

          <Badge
            variant="paper"
            icon={CategoryGlyph}
            className="absolute bottom-4 left-4 z-10"
          >
            {meta?.singular ?? 'Event'}
          </Badge>

          {ended ? (
            <span className="absolute inset-0 z-20 grid bg-ink/55 text-[0.65rem] font-extrabold tracking-[0.2em] text-paper uppercase backdrop-blur-[2px] place-items-center">
              Event ended
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <p className="flex items-center gap-2 text-[0.66rem] font-bold tracking-[0.1em] text-ink/70 uppercase">
            <Clock size={12} strokeWidth={2.2} aria-hidden="true" />
            <time dateTime={event.startTime}>{formatTime(event.startTime)}</time>
            <span className="h-1 w-1 rounded-full bg-ink/30" aria-hidden="true" />
            {ended ? 'Past event' : 'On sale'}
          </p>

          <h3 className="mt-3 line-clamp-2 font-heading text-[clamp(1.55rem,2.2vw,2.05rem)] leading-[0.98] tracking-[-0.03em] break-words text-ink">
            {event.name}
          </h3>

          <p className="mt-3 flex items-center gap-1.5 text-small text-ink-muted">
            <MapPin size={14} strokeWidth={2} aria-hidden="true" />
            <span className="truncate">{event.venue || 'Venue to be announced'}</span>
          </p>

          <div className="mt-auto flex items-end justify-between gap-4 border-t border-ink/10 pt-4">
            <span className="text-[0.92rem] font-extrabold tracking-[-0.01em] text-ink">
              {formatPrice(event.price)}
              <span className="ml-1 text-[0.65rem] font-medium tracking-normal text-ink/70">
                / seat
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-[0.7rem] font-extrabold text-ink">
              {ended ? 'View listing' : 'View event'}
              <ArrowUpRight
                size={15}
                strokeWidth={2.3}
                aria-hidden="true"
                className="transition-transform duration-300 ease-brand motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
              />
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
})

export function EventCardSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-[1.75rem] border border-ink/10 bg-card"
      aria-hidden="true"
    >
      <div className="skeleton aspect-[4/5] w-full rounded-none" />
      <div className="p-5 sm:p-6">
        <div className="skeleton skeleton--line w-1/3" />
        <div className="skeleton skeleton--line mt-3 h-7 w-4/5" />
        <div className="skeleton skeleton--line mt-3 w-2/3" />
        <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4">
          <div className="skeleton skeleton--line skeleton--price" />
          <div className="skeleton skeleton--pill" />
        </div>
      </div>
    </div>
  )
}
