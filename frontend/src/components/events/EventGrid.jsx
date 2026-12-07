import { EventCard, EventCardSkeleton } from './EventCard'

export function EventGrid({ events = [], loading = false, skeletonCount = 6 }) {
  if (loading) {
    return (
      <div
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
        aria-busy="true"
        aria-live="polite"
      >
        <span className="sr-only">Loading events</span>
        {Array.from({ length: skeletonCount }, (_, index) => (
          <EventCardSkeleton key={index} />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {events.map((event, index) => (
        <EventCard
          key={event.id ?? `${event.name}-${event.startTime}-${index}`}
          event={event}
          index={index}
        />
      ))}
    </div>
  )
}
