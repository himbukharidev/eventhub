import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CircleAlert,
  Clock3,
  MapPin,
  Megaphone,
  Pencil,
  Plus,
  Sparkles,
  Ticket,
  Trash2,
  UsersRound,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useMyBookings, useBookingEvents } from '../hooks/useBookings'
import { useEvents } from '../hooks/useEvents'
import { useDeleteEvent } from '../hooks/useEventMutations'
import { ApiError } from '../lib/api'
import { CATEGORY_META } from '../lib/constants'
import {
  formatBookingCode,
  formatDay,
  formatLongDate,
  formatMonth,
  formatNumber,
  formatPrice,
  formatTime,
  getInitials,
  isPast,
} from '../lib/format'
import { cx } from '../lib/cx'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { PageLoader } from '../components/ui/PageLoader'
import { Reveal } from '../components/ui/Reveal'
import { EventArtwork } from '../components/events/EventArtwork'

function sortBookings(bookings, eventsById) {
  return [...bookings].sort((left, right) => {
    const leftEvent = eventsById.get(String(left.eventId))
    const rightEvent = eventsById.get(String(right.eventId))
    const leftPast = leftEvent ? isPast(leftEvent.startTime) : true
    const rightPast = rightEvent ? isPast(rightEvent.startTime) : true

    if (leftPast !== rightPast) return leftPast ? 1 : -1

    const leftTime = new Date(leftEvent?.startTime ?? 0).getTime()
    const rightTime = new Date(rightEvent?.startTime ?? 0).getTime()
    return leftPast ? rightTime - leftTime : leftTime - rightTime
  })
}

function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <div className="dash-stat">
      <span className="dash-stat__icon" aria-hidden="true">
        <Icon size={18} strokeWidth={1.9} />
      </span>
      <p className="dash-stat__value">{value}</p>
      <p className="dash-stat__label">{label}</p>
      {detail ? <p className="dash-stat__detail">{detail}</p> : null}
    </div>
  )
}

function TicketStub({ booking, event }) {
  const past = event ? isPast(event.startTime) : false

  return (
    <article className={cx('ticket-stub', past && 'ticket-stub--past')}>
      <div className="ticket-stub__date" aria-hidden="true">
        <span>{event ? formatDay(event.startTime) : '—'}</span>
        <strong>{event ? formatMonth(event.startTime) : '—'}</strong>
      </div>

      <div className="ticket-stub__body">
        <div className="ticket-stub__top">
          <Badge variant={past ? 'outline' : 'soft'} icon={past ? Clock3 : Ticket}>
            {past ? 'Past event' : 'Reserved'}
          </Badge>
          <span className="ticket-stub__ref">{formatBookingCode(booking.id)}</span>
        </div>

        {event ? (
          <>
            <h3>
              <Link to={`/events/${event.id}`}>{event.name}</Link>
            </h3>
            <div className="ticket-stub__meta">
              <span>
                <CalendarDays size={13} aria-hidden="true" />
                {formatLongDate(event.startTime)}
              </span>
              <span>
                <MapPin size={13} aria-hidden="true" />
                {event.venue}
              </span>
            </div>
          </>
        ) : (
          <>
            <h3>Event details unavailable</h3>
            <p className="ticket-stub__missing">
              This booking points to event #{booking.eventId}. The listing could not
              be loaded right now.
            </p>
          </>
        )}
      </div>

      <div className="ticket-stub__stub">
        <span>
          <UsersRound size={14} aria-hidden="true" />
          {booking.quantity} {booking.quantity === 1 ? 'seat' : 'seats'}
        </span>
        {event ? (
          <Link to={`/events/${event.id}`}>
            View event
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </article>
  )
}

export default function DashboardPage() {
  useDocumentTitle('Your dashboard')
  const { user, isOrganizer } = useAuth()
  const { toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [eventToDelete, setEventToDelete] = useState(null)

  const requestedTab = searchParams.get('tab')
  const activeTab = isOrganizer && requestedTab === 'hosting' ? 'hosting' : 'tickets'

  const {
    data: bookings = [],
    isLoading: bookingsLoading,
    isError: bookingsError,
    refetch: refetchBookings,
  } = useMyBookings()

  const { eventsById } = useBookingEvents(bookings)

  const {
    data: eventsPage,
    isLoading: eventsLoading,
    isError: eventsError,
    refetch: refetchEvents,
  } = useEvents()

  const deleteEvent = useDeleteEvent()

  const sortedBookings = useMemo(
    () => sortBookings(bookings, eventsById),
    [bookings, eventsById],
  )

  const hostedEvents = useMemo(() => {
    const items = eventsPage?.items ?? []
    if (!user?.username) return []

    return items
      .filter(
        (event) =>
          event.organizer?.userName?.toLowerCase() === user.username.toLowerCase(),
      )
      .sort((left, right) => {
        const leftPast = isPast(left.startTime)
        const rightPast = isPast(right.startTime)
        if (leftPast !== rightPast) return leftPast ? 1 : -1
        return leftPast
          ? new Date(right.startTime) - new Date(left.startTime)
          : new Date(left.startTime) - new Date(right.startTime)
      })
  }, [eventsPage, user])

  const seatsBooked = bookings.reduce(
    (total, booking) => total + (Number(booking.quantity) || 0),
    0,
  )

  const upcomingHosted = hostedEvents.filter((event) => !isPast(event.startTime)).length
  const upcomingTickets = sortedBookings.filter((booking) => {
    const event = eventsById.get(String(booking.eventId))
    return event ? !isPast(event.startTime) : false
  }).length

  const setTab = (tab) => {
    const next = new URLSearchParams(searchParams)
    if (tab === 'tickets') next.delete('tab')
    else next.set('tab', tab)
    setSearchParams(next)
  }

  const handleDelete = async () => {
    if (!eventToDelete) return

    try {
      await deleteEvent.mutateAsync(eventToDelete.id)
      toast({
        variant: 'success',
        title: 'Event removed',
        message: `${eventToDelete.name} is off the calendar.`,
      })
      setEventToDelete(null)
    } catch (error) {
      toast({
        variant: 'error',
        title: 'Could not delete the event',
        message:
          error instanceof ApiError
            ? error.message
            : 'The server did not complete the request.',
      })
    }
  }

  const firstName = user?.username ?? 'there'

  return (
    <div className="dashboard page-enter">
      <header className="dashboard__hero">
        <div className="page-container dashboard__hero-inner">
          <div className="dashboard__identity">
            <span className="avatar dashboard__avatar">{getInitials(user?.username)}</span>
            <div>
              <p className="eyebrow">
                <span className="eyebrow__dot" aria-hidden="true" />
                {isOrganizer ? 'Your organizer desk' : 'Your guest list'}
              </p>
              <h1>
                Good to see you, <em>{firstName}.</em>
              </h1>
              <p>
                {isOrganizer
                  ? 'Your tickets and the events you host, in one considered view.'
                  : 'Every seat you have saved and every night still ahead, in one place.'}
              </p>
            </div>
          </div>

          <div className="dashboard__hero-actions">
            <Button to="/events" variant="secondary" icon={ArrowUpRight}>
              Browse events
            </Button>
            {isOrganizer ? (
              <Button to="/events/new" icon={Plus} iconRight={false}>
                Host an event
              </Button>
            ) : null}
          </div>
        </div>
      </header>

      <div className="page-container dashboard__body">
        <section className="dashboard__stats" aria-label="Your EventHub at a glance">
          <StatCard
            icon={Ticket}
            label="Tickets held"
            value={bookingsLoading ? '—' : bookings.length}
            detail={`${upcomingTickets} upcoming`}
          />
          <StatCard
            icon={UsersRound}
            label="Seats reserved"
            value={bookingsLoading ? '—' : formatNumber(seatsBooked)}
            detail="Across all bookings"
          />
          <StatCard
            icon={Megaphone}
            label="Events hosted"
            value={isOrganizer ? (eventsLoading ? '—' : hostedEvents.length) : '—'}
            detail={isOrganizer ? `${upcomingHosted} upcoming` : 'Organizer accounts only'}
          />
          <StatCard
            icon={Sparkles}
            label="Account type"
            value={isOrganizer ? 'Host' : 'Guest'}
            detail={isOrganizer ? 'Organizer access' : 'Attendee access'}
          />
        </section>

        <div className="dashboard__tabs" role="tablist" aria-label="Dashboard sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tickets'}
            className={cx('dashboard-tab', activeTab === 'tickets' && 'is-active')}
            onClick={() => setTab('tickets')}
          >
            <Ticket size={16} aria-hidden="true" />
            My tickets
            <span>{bookings.length}</span>
          </button>
          {isOrganizer ? (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'hosting'}
              className={cx('dashboard-tab', activeTab === 'hosting' && 'is-active')}
              onClick={() => setTab('hosting')}
            >
              <Megaphone size={16} aria-hidden="true" />
              Hosting
              <span>{hostedEvents.length}</span>
            </button>
          ) : null}
        </div>

        {activeTab === 'tickets' ? (
          <section className="dashboard__panel" role="tabpanel" aria-label="My tickets">
            <div className="dashboard__panel-head">
              <div>
                <p className="eyebrow">Saved to your name</p>
                <h2>
                  Your <em>tickets.</em>
                </h2>
              </div>
              {sortedBookings.length > 0 ? (
                <p className="dashboard__panel-note">
                  {sortedBookings.length}{' '}
                  {sortedBookings.length === 1 ? 'booking' : 'bookings'} ·{' '}
                  {formatNumber(seatsBooked)} seats
                </p>
              ) : null}
            </div>

            {bookingsLoading ? (
              <PageLoader label="Loading your tickets" />
            ) : bookingsError ? (
              <EmptyState
                icon={CircleAlert}
                title="Your tickets did not load"
                description="We could not read your bookings from the server. Check the API connection and try again."
                action={
                  <Button onClick={() => refetchBookings()}>
                    Try again
                  </Button>
                }
              />
            ) : sortedBookings.length > 0 ? (
              <div className="ticket-list">
                {sortedBookings.map((booking) => (
                  <Reveal key={booking.id ?? `${booking.eventId}-${booking.quantity}`}>
                    <TicketStub
                      booking={booking}
                      event={eventsById.get(String(booking.eventId))}
                    />
                  </Reveal>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Ticket}
                title="No tickets yet — the calendar is open"
                description="When you reserve a seat, the booking, reference and event details will all appear here."
                action={
                  <Button to="/events" icon={ArrowUpRight}>
                    Find your first event
                  </Button>
                }
              />
            )}
          </section>
        ) : (
          <section className="dashboard__panel" role="tabpanel" aria-label="Events you host">
            <div className="dashboard__panel-head">
              <div>
                <p className="eyebrow">The other side of the door</p>
                <h2>
                  Your <em>rooms.</em>
                </h2>
              </div>
              <Button to="/events/new" size="sm" icon={Plus} iconRight={false}>
                New event
              </Button>
            </div>

            {eventsLoading ? (
              <PageLoader label="Loading hosted events" />
            ) : eventsError ? (
              <EmptyState
                icon={CircleAlert}
                title="Your hosted events did not load"
                description="The event service did not answer. Check the API connection and try again."
                action={<Button onClick={() => refetchEvents()}>Try again</Button>}
              />
            ) : hostedEvents.length > 0 ? (
              <div className="hosting-list">
                {hostedEvents.map((event) => {
                  const past = isPast(event.startTime)

                  return (
                    <article
                      className={cx('hosting-row', past && 'hosting-row--past')}
                      key={event.id}
                    >
                      <div className="hosting-row__art">
                        <EventArtwork event={event} tone={past ? 'paper' : 'ink'} />
                      </div>

                      <div className="hosting-row__body">
                        <div className="hosting-row__badges">
                          <Badge variant={past ? 'outline' : 'soft'}>
                            {CATEGORY_META[event.category]?.singular ?? 'Event'}
                          </Badge>
                          {past ? <span>Past</span> : null}
                        </div>
                        <h3>
                          <Link to={`/events/${event.id}`}>{event.name}</Link>
                        </h3>
                        <div className="hosting-row__meta">
                          <span>
                            <CalendarDays size={13} aria-hidden="true" />
                            {formatLongDate(event.startTime)} · {formatTime(event.startTime)}
                          </span>
                          <span>
                            <MapPin size={13} aria-hidden="true" />
                            {event.venue}
                          </span>
                        </div>
                      </div>

                      <dl className="hosting-row__numbers">
                        <div>
                          <dt>Capacity</dt>
                          <dd>{formatNumber(event.capacity)}</dd>
                        </div>
                        <div>
                          <dt>Per seat</dt>
                          <dd>{formatPrice(event.price)}</dd>
                        </div>
                      </dl>

                      <div className="hosting-row__actions">
                        <Button
                          to={`/events/${event.id}`}
                          variant="ghost"
                          size="sm"
                          icon={ArrowUpRight}
                        >
                          View
                        </Button>
                        <Button
                          to={`/events/${event.id}/edit`}
                          variant="secondary"
                          size="sm"
                          icon={Pencil}
                          iconRight={false}
                        >
                          Edit
                        </Button>
                        <button
                          type="button"
                          className="hosting-row__delete"
                          onClick={() => setEventToDelete(event)}
                          aria-label={`Delete ${event.name}`}
                          title="Delete event"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <EmptyState
                icon={Megaphone}
                title="No rooms of your own yet"
                description="Publish a gathering and it will appear here with its capacity, price and edit controls. The API lists the latest ten events, so this view follows the current calendar page."
                action={
                  <Button to="/events/new" icon={Plus} iconRight={false}>
                    Create your first event
                  </Button>
                }
              />
            )}
          </section>
        )}

        {!isOrganizer ? (
          <aside className="dashboard__upgrade">
            <span className="dashboard__upgrade-icon" aria-hidden="true">
              <Megaphone size={22} strokeWidth={1.8} />
            </span>
            <div>
              <p className="eyebrow">For when you are ready</p>
              <h2>Every attendee is a host in waiting.</h2>
              <p>
                Organizer accounts can publish events. This account is set up for
                attending — the guest experience is yours to enjoy.
              </p>
            </div>
            <Button to="/events" variant="secondary" icon={ArrowRight}>
              Keep exploring
            </Button>
          </aside>
        ) : null}

        <div className="dashboard__footnote">
          <Clock3 size={14} aria-hidden="true" />
          <p>
            Bookings are read from <code>/api/bookings/me</code>. Event capacity,
            availability and cancellation are managed by the EventHub API.
          </p>
          <Link to="/events">Browse the calendar</Link>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(eventToDelete)}
        onClose={() => setEventToDelete(null)}
        onConfirm={handleDelete}
        title="Delete this event?"
        description={
          eventToDelete
            ? `${eventToDelete.name} will be removed from the public calendar. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete event"
        loading={deleteEvent.isPending}
      />
    </div>
  )
}
