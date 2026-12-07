import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock, MapPin } from 'lucide-react'
import { CATEGORY_META } from '../../lib/constants'
import { CATEGORY_ICONS } from '../../lib/icons'
import {
  formatDate,
  formatDay,
  formatMonth,
  formatPrice,
  formatTime,
} from '../../lib/format'
import { usePrefetchEvent } from '../../hooks/useEvents'
import { Badge } from '../ui/Badge'
import { EventArtwork } from '../events/EventArtwork'
import { cx } from '../../lib/cx'

function EventDate({ value, className }) {
  return (
    <span
      className={cx(
        'flex w-14 shrink-0 flex-col items-center justify-center rounded-[0.85rem] border px-2 py-2 leading-none',
        className,
      )}
      aria-hidden="true"
    >
      <span className="font-heading text-[1.65rem] leading-none">{formatDay(value)}</span>
      <span className="mt-1 text-[0.56rem] font-bold tracking-[0.14em] uppercase opacity-70">
        {formatMonth(value)}
      </span>
    </span>
  )
}

function ProgrammeRow({ event }) {
  const prefetchEvent = usePrefetchEvent()
  const meta = CATEGORY_META[event.category]
  const CategoryIcon = CATEGORY_ICONS[event.category]

  return (
    <Link
      to={`/events/${event.id}`}
      onPointerEnter={() => prefetchEvent(event.id)}
      onFocus={() => prefetchEvent(event.id)}
      className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-[1.35rem] border border-ink/15 bg-paper/60 p-3.5 text-ink transition-[background-color,border-color,color,transform] duration-300 ease-brand hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-paper sm:gap-4 sm:p-4"
    >
      <EventDate
        value={event.startTime}
        className="border-ink/15 bg-paper text-ink group-hover:border-paper/25 group-hover:bg-paper group-hover:text-ink"
      />

      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-[0.6rem] font-bold tracking-[0.12em] uppercase text-ink/70 transition-colors group-hover:text-paper/70">
          {CategoryIcon ? <CategoryIcon size={11} strokeWidth={2.2} aria-hidden="true" /> : null}
          {meta?.singular ?? 'Event'}
          <span aria-hidden="true">·</span>
          {formatTime(event.startTime)}
        </span>
        <span className="mt-1 line-clamp-2 block font-heading text-[clamp(1.15rem,1.8vw,1.45rem)] leading-[1.03] tracking-[-0.02em]">
          {event.name}
        </span>
        <span className="mt-1 block truncate text-[0.7rem] text-ink/70 transition-colors group-hover:text-paper/70">
          {event.venue || 'Venue to be announced'}
        </span>
      </span>

      <ArrowUpRight
        size={17}
        strokeWidth={2.1}
        aria-hidden="true"
        className="opacity-55 transition-transform duration-300 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </Link>
  )
}

export function HomeEventProgramme({ events }) {
  const prefetchEvent = usePrefetchEvent()
  const [featured, ...secondary] = events
  const meta = CATEGORY_META[featured.category]
  const CategoryIcon = CATEGORY_ICONS[featured.category]
  const hasSecondary = secondary.length > 0

  return (
    <div
      className={cx(
        'grid gap-4 lg:gap-6',
        hasSecondary && 'lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)]',
      )}
    >
      <Link
        to={`/events/${featured.id}`}
        onPointerEnter={() => prefetchEvent(featured.id)}
        onFocus={() => prefetchEvent(featured.id)}
        className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-ink/15 bg-card transition-[border-color,box-shadow,transform] duration-300 ease-brand hover:-translate-y-1 hover:border-ink/30 hover:shadow-raised"
      >
        <div className="relative aspect-[16/10] overflow-hidden border-b border-ink/10 bg-surface-2">
          <EventArtwork
            event={featured}
            tone="ink"
            priority
            className="absolute inset-0 transition-transform duration-700 ease-brand group-hover:scale-[1.025]"
          />
          <span
            className="absolute top-4 right-4 z-10 flex min-w-[58px] flex-col items-center justify-center rounded-chip border border-paper/20 bg-paper px-3 py-2 text-ink shadow-card"
            aria-hidden="true"
          >
            <span className="font-heading text-[1.55rem] leading-none">{formatDay(featured.startTime)}</span>
            <span className="mt-1 text-[0.54rem] font-extrabold tracking-[0.14em] uppercase opacity-70">
              {formatMonth(featured.startTime)}
            </span>
          </span>
          <Badge
            variant="paper"
            icon={CategoryIcon}
            className="absolute bottom-4 left-4 z-10"
          >
            {meta?.singular ?? 'Event'}
          </Badge>
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <p className="flex items-center gap-2 text-[0.68rem] font-semibold text-ink/70">
            <Clock size={12} strokeWidth={2.2} aria-hidden="true" />
            {formatDate(featured.startTime)} · {formatTime(featured.startTime)}
          </p>
          <h3 className="mt-3 line-clamp-2 font-heading text-[clamp(1.85rem,3vw,2.7rem)] leading-[0.98] tracking-[-0.03em] text-ink">
            {featured.name}
          </h3>
          <p className="mt-3 flex items-center gap-1.5 text-small text-ink-muted">
            <MapPin size={14} strokeWidth={2} aria-hidden="true" />
            <span className="truncate">{featured.venue || 'Venue to be announced'}</span>
          </p>

          <div className="mt-auto flex items-center justify-between gap-4 border-t border-ink/10 pt-4">
            <span className="text-[0.92rem] font-extrabold tracking-[-0.01em] text-ink">
              {formatPrice(featured.price)}
              <span className="ml-1 text-[0.65rem] font-medium tracking-normal text-ink/70">
                / seat
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-[0.72rem] font-extrabold text-ink">
              Reserve
              <ArrowUpRight
                size={15}
                strokeWidth={2.3}
                aria-hidden="true"
                className="transition-transform duration-300 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </span>
          </div>
        </div>
      </Link>

      {hasSecondary ? (
        <div className="grid content-start gap-3">
          {secondary.map((event) => (
            <ProgrammeRow key={event.id ?? `${event.name}-${event.startTime}`} event={event} />
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function HomeEventProgrammeSkeleton() {
  return (
    <div
      className="grid gap-4 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)] lg:gap-6"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="overflow-hidden rounded-[1.75rem] border border-ink/10 bg-card">
        <div className="skeleton aspect-[16/10] w-full" />
        <div className="space-y-3 p-6">
          <div className="skeleton skeleton--line skeleton--short" />
          <div className="skeleton skeleton--line skeleton--title" />
          <div className="skeleton skeleton--line" />
          <div className="mt-5 border-t border-ink/10 pt-4">
            <div className="skeleton skeleton--line skeleton--price" />
          </div>
        </div>
      </div>
      <div className="grid content-start gap-3">
        {[0, 1].map((item) => (
          <div
            key={item}
            className="flex items-center gap-4 rounded-[1.35rem] border border-ink/10 bg-card p-4"
          >
            <div className="skeleton h-16 w-14 shrink-0 rounded-[0.85rem]" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="skeleton skeleton--line skeleton--short" />
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line skeleton--short" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading events</span>
    </div>
  )
}
