import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  CircleAlert,
  Clock3,
  Copy,
  MapPin,
  Megaphone,
  Pencil,
  ShieldCheck,
  Ticket,
  Trash2,
  UsersRound,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEvent } from '../hooks/useEvents'
import { useDeleteEvent } from '../hooks/useEventMutations'
import { useCopyToClipboard } from '../hooks/useCopyToClipboard'
import { ApiError } from '../lib/api'
import { CATEGORY_META } from '../lib/constants'
import {
  formatBookingCode,
  formatLongDate,
  formatNumber,
  formatPrice,
  formatTime,
  getInitials,
  isPast,
} from '../lib/format'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { InlineAlert } from '../components/ui/InlineAlert'
import { EventArtwork } from '../components/events/EventArtwork'
import { PosterArt } from '../components/events/PosterArt'
import { BookingPanel } from '../components/events/BookingPanel'

function DetailKicker({ index, children }) {
  return (
    <p className="flex items-center gap-3 text-[0.68rem] font-semibold tracking-[0.06em] text-ink/65">
      <span className="font-heading text-[1.3rem] leading-none tracking-[-0.02em] text-ink/35">
        {index}
      </span>
      <span className="h-px w-8 bg-ink/15" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

function Fact({ icon: Icon, label, children }) {
  return (
    <div className="rounded-[1.25rem] border border-ink/12 bg-paper/55 p-4">
      <dt className="flex items-center gap-2 text-[0.61rem] font-extrabold tracking-[0.09em] text-ink/65 uppercase">
        <Icon size={15} strokeWidth={2.1} aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-2 text-small font-semibold leading-snug text-ink">
        {children}
      </dd>
    </div>
  )
}

function EventDetailSkeleton() {
  return (
    <div
      className="page-enter"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Container className="py-[clamp(1.75rem,4vw,3rem)]">
        <div className="skeleton skeleton--line w-44" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12">
          <div className="skeleton aspect-[4/5] w-full rounded-[2rem]" />
          <div>
            <div className="skeleton skeleton--line w-28" />
            <div className="skeleton mt-5 h-16 w-4/5 rounded-[1rem]" />
            <div className="skeleton skeleton--line mt-4 w-full" />
            <div className="skeleton skeleton--line mt-3 w-3/4" />
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="skeleton h-20 rounded-[1.25rem]" />
              ))}
            </div>
            <div className="mt-7 flex gap-2">
              <div className="skeleton h-10 w-36 rounded-chip" />
              <div className="skeleton h-10 w-28 rounded-chip" />
            </div>
          </div>
        </div>
        <span className="sr-only">Loading event details</span>
      </Container>
    </div>
  )
}

export default function EventDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const { toast } = useToast()
  const { copied, copy } = useCopyToClipboard()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const {
    data: event,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useEvent(id, { enabled: isAuthenticated })

  useDocumentTitle(event?.name || 'Event details')

  const deleteEvent = useDeleteEvent()

  const isOwner =
    Boolean(event?.organizer?.userName) &&
    event.organizer.userName.toLowerCase() === user?.username?.toLowerCase()

  const ended = event ? isPast(event.startTime) : false
  const category = event ? CATEGORY_META[event.category] : null
  const organizerName = event?.organizer?.userName || 'The EventHub community'
  const venue = event?.venue || 'Venue to be announced'
  const description =
    event?.description || 'The host has not added a description for this gathering yet.'

  const handleShare = async () => {
    const ok = await copy(window.location.href)
    toast({
      variant: ok ? 'success' : 'error',
      title: ok ? 'Link copied' : 'Could not copy the link',
      message: ok
        ? 'Send it to whoever is coming with you.'
        : 'Copy the address from your browser bar instead.',
    })
  }

  const handleDelete = async () => {
    try {
      await deleteEvent.mutateAsync(event.id)
      setConfirmOpen(false)
      toast({
        variant: 'success',
        title: 'Event removed',
        message: `${event.name} is no longer on the calendar.`,
      })
      navigate('/dashboard?tab=hosting')
    } catch (requestError) {
      toast({
        variant: 'error',
        title: 'Could not remove the event',
        message:
          requestError instanceof ApiError
            ? requestError.message
            : 'The server did not complete the request.',
      })
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="page-enter">
        <Container className="py-[clamp(2.5rem,6vw,5rem)]">
          <div className="mx-auto grid max-w-[1080px] overflow-hidden rounded-[2rem] border border-ink/15 bg-card shadow-raised lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="relative min-h-[330px] overflow-hidden bg-ink sm:min-h-[450px]">
              <PosterArt
                category="CONCERT"
                title="Members Only"
                tone="ink"
                className="absolute inset-0"
              />
              <span
                className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent"
                aria-hidden="true"
              />
              <span className="absolute bottom-6 left-6 z-10 inline-flex items-center gap-1.5 rounded-chip border border-paper/25 bg-paper/10 px-3 py-2 text-[0.58rem] font-extrabold tracking-[0.1em] text-paper uppercase backdrop-blur-sm">
                <ShieldCheck size={13} strokeWidth={2.2} aria-hidden="true" />
                Private listing
              </span>
            </div>

            <div className="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-[clamp(2.75rem,5vw,4.5rem)]">
              <Badge variant="soft">One sign-in away</Badge>
              <h1 className="mt-5 max-w-[12ch] font-heading text-[clamp(2.4rem,4.8vw,4rem)] leading-[0.94] tracking-[-0.05em] text-ink">
                This room is for members.
              </h1>
              <p className="mt-5 max-w-[48ch] text-body leading-relaxed text-ink-muted">
                Event details, seat counts and bookings live behind the EventHub
                guest list. Sign in or create a free account to see the full listing.
              </p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <Button
                  to="/login"
                  state={{ from: `/events/${id}` }}
                  icon={ArrowUpRight}
                >
                  Sign in
                </Button>
                <Button to="/register" variant="secondary">
                  Create an account
                </Button>
              </div>
              <Link
                to="/events"
                className="mt-6 inline-flex items-center gap-1.5 text-[0.7rem] font-bold text-ink/65 transition-colors hover:text-ink"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                Back to the calendar
              </Link>
            </div>
          </div>
        </Container>
      </div>
    )
  }

  if (isLoading && !event) {
    return <EventDetailSkeleton />
  }

  if (isError && !event) {
    const notFound = error instanceof ApiError && error.status === 404

    return (
      <div className="page-enter">
        <Container className="py-[clamp(3.5rem,8vw,6rem)]">
          <EmptyState
            icon={notFound ? CalendarDays : CircleAlert}
            title={notFound ? 'This event is not on the list' : 'The listing did not load'}
            description={
              notFound
                ? 'It may have been removed by its host, or the listing could belong to a different page of the API. Head back to the calendar and look again.'
                : 'We could not read this event from the server. Check that the Spring Boot API is running, then try again.'
            }
            action={
              <div className="flex flex-wrap justify-center gap-2.5">
                <Button to="/events" variant="secondary" icon={ArrowLeft} iconRight={false}>
                  All events
                </Button>
                {!notFound ? (
                  <Button onClick={() => refetch()} loading={isFetching}>
                    Try again
                  </Button>
                ) : null}
              </div>
            }
          />
        </Container>
      </div>
    )
  }

  if (!event) return null

  return (
    <article className="page-enter">
      <Container className="py-[clamp(1.5rem,3vw,2.5rem)] pb-[clamp(3.5rem,8vw,6rem)]">
        <nav
          className="flex flex-wrap items-center gap-2 text-[0.68rem] font-semibold text-ink/60"
          aria-label="Breadcrumb"
        >
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            The calendar
          </Link>
          <span className="text-ink/30" aria-hidden="true">
            /
          </span>
          <span>{category?.label ?? 'Event'}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-ink/20 bg-ink shadow-lg">
              <EventArtwork
                event={event}
                tone="ink"
                priority
                className="absolute inset-0"
              />
              <span
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/60 to-transparent"
                aria-hidden="true"
              />
              <span className="absolute top-5 right-5 z-10 rounded-chip border border-paper/25 bg-ink/35 px-3 py-2 text-[0.55rem] font-extrabold tracking-[0.13em] text-paper backdrop-blur-md">
                EH / {String(event.id ?? '000').padStart(3, '0')}
              </span>
              <span className="absolute bottom-5 left-5 z-10 text-[0.56rem] font-bold tracking-[0.14em] text-paper/75 uppercase">
                The city programme / {category?.singular ?? 'Gathering'}
              </span>
              {ended ? (
                <span className="absolute right-5 bottom-5 z-10 rounded-chip bg-paper px-3 py-1.5 text-[0.58rem] font-extrabold tracking-[0.1em] text-ink uppercase">
                  Event ended
                </span>
              ) : null}
            </div>
          </div>

          <div className="py-1 lg:py-6">
            <div className="flex flex-wrap gap-2">
              <Badge variant="soft" icon={category ? Ticket : CalendarDays}>
                {category?.label ?? 'Gathering'}
              </Badge>
              {ended ? (
                <Badge variant="outline">Past event</Badge>
              ) : (
                <Badge variant="outline" icon={ShieldCheck}>
                  On the calendar
                </Badge>
              )}
            </div>

            <h1 className="mt-5 max-w-[13ch] font-heading text-[clamp(2.9rem,6vw,5.6rem)] leading-[0.88] tracking-[-0.055em] break-words text-ink">
              {event.name}
            </h1>

            <p className="mt-5 line-clamp-3 max-w-[50ch] text-body leading-relaxed break-words text-ink-muted">
              {description}
            </p>

            <dl className="mt-7 grid overflow-hidden rounded-[1.5rem] border border-ink/12 bg-card sm:grid-cols-3">
              <div className="border-b border-ink/10 p-4 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0">
                <dt className="flex items-center gap-2 text-[0.6rem] font-extrabold tracking-[0.09em] text-ink/65 uppercase">
                  <CalendarDays size={14} aria-hidden="true" />
                  Date
                </dt>
                <dd className="mt-2 text-small font-semibold leading-snug text-ink">
                  <time dateTime={event.startTime}>
                    {formatLongDate(event.startTime)}
                  </time>
                </dd>
              </div>
              <div className="border-b border-ink/10 p-4 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0">
                <dt className="flex items-center gap-2 text-[0.6rem] font-extrabold tracking-[0.09em] text-ink/65 uppercase">
                  <Clock3 size={14} aria-hidden="true" />
                  Starts
                </dt>
                <dd className="mt-2 text-small font-semibold leading-snug text-ink">
                  <time dateTime={event.startTime}>
                    {formatTime(event.startTime)}
                  </time>
                </dd>
              </div>
              <div className="p-4">
                <dt className="flex items-center gap-2 text-[0.6rem] font-extrabold tracking-[0.09em] text-ink/65 uppercase">
                  <MapPin size={14} aria-hidden="true" />
                  Venue
                </dt>
                <dd className="mt-2 text-small font-semibold leading-snug text-ink">
                  {venue}
                </dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-wrap gap-2.5">
              <Button
                onClick={handleShare}
                variant="secondary"
                icon={copied ? Check : Copy}
              >
                {copied ? 'Link copied' : 'Share this event'}
              </Button>
              {isOwner ? (
                <Button
                  to={`/events/${event.id}/edit`}
                  variant="ghost"
                  icon={Pencil}
                  iconRight={false}
                >
                  Edit listing
                </Button>
              ) : null}
            </div>

            <p className="mt-5 text-[0.62rem] tracking-[0.03em] text-ink/60">
              Listing reference {formatBookingCode(event.id)}
              {event.createdAt
                ? ` · Published ${formatLongDate(event.createdAt)}`
                : ''}
            </p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 border-t border-ink/15 pt-9 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)] lg:items-start lg:gap-12 lg:pt-11">
          <div className="order-2 flex flex-col gap-11 lg:order-1">
            {ended ? (
              <InlineAlert variant="info" title="This event has already taken place">
                The listing stays up for reference, but bookings are closed. The
                calendar is full of other rooms to try.
              </InlineAlert>
            ) : null}

            <section aria-labelledby="detail-about">
              <DetailKicker index="01">About the gathering</DetailKicker>
              <h2
                id="detail-about"
                className="mt-3 font-heading text-[clamp(2.1rem,4vw,3.4rem)] leading-[0.98] tracking-[-0.04em] text-ink"
              >
                The <em>brief.</em>
              </h2>
              <blockquote className="mt-6 rounded-[1.75rem] border border-ink/12 bg-card p-6 sm:p-8">
                <p className="font-heading text-[clamp(1.4rem,2.5vw,2.1rem)] leading-[1.35] tracking-[-0.02em] text-ink">
                  {description}
                </p>
                <footer className="mt-5 border-t border-ink/10 pt-3.5 text-[0.62rem] font-bold tracking-[0.08em] text-ink/60 uppercase">
                  — {organizerName}
                </footer>
              </blockquote>
            </section>

            <section aria-labelledby="detail-facts">
              <DetailKicker index="02">The practical details</DetailKicker>
              <h2
                id="detail-facts"
                className="mt-3 font-heading text-[clamp(2.1rem,4vw,3.4rem)] leading-[0.98] tracking-[-0.04em] text-ink"
              >
                Good to <em>know.</em>
              </h2>
              <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                <Fact icon={CalendarDays} label="Date">
                  <time dateTime={event.startTime}>
                    {formatLongDate(event.startTime)}
                  </time>
                </Fact>
                <Fact icon={Clock3} label="Start time">
                  <time dateTime={event.startTime}>
                    {formatTime(event.startTime)}
                  </time>
                </Fact>
                <Fact icon={MapPin} label="Venue">
                  {venue}
                </Fact>
                <Fact icon={UsersRound} label="Capacity">
                  {formatNumber(event.capacity)} guests
                </Fact>
                <Fact icon={Ticket} label="Ticket">
                  {formatPrice(event.price)} per seat
                </Fact>
                <Fact icon={Megaphone} label="Hosted by">
                  {organizerName}
                </Fact>
              </dl>
            </section>

            <section className="grid gap-5 rounded-[1.75rem] bg-ink p-6 text-paper sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-7">
              <span
                className="grid h-14 w-14 place-items-center rounded-full border border-paper/25 bg-paper/10 font-heading text-[1.25rem] italic text-paper"
                aria-hidden="true"
              >
                {getInitials(organizerName)}
              </span>
              <div>
                <p className="text-[0.63rem] font-semibold tracking-[0.08em] text-paper/65">
                  In good hands
                </p>
                <h3 className="mt-1.5 font-heading text-[1.55rem] leading-none tracking-[-0.025em] text-paper">
                  {organizerName}
                </h3>
                <p className="mt-2 max-w-[50ch] text-small leading-relaxed text-paper-muted">
                  The host publishes and manages this listing. If plans change, the
                  calendar entry is the first place to check.
                </p>
              </div>
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 text-[0.68rem] font-extrabold text-paper transition-[gap] duration-200 hover:gap-2.5 sm:justify-self-end"
              >
                More events
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </section>
          </div>

          <aside className="order-1 flex flex-col gap-3 lg:order-2 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]">
            {isOwner ? (
              <div className="rounded-[1.5rem] border border-dashed border-ink/25 bg-paper/55 p-5">
                <Badge variant="soft" icon={ShieldCheck}>
                  Your listing
                </Badge>
                <p className="mt-3 text-small leading-relaxed text-ink-muted">
                  Update the room, the date or the capacity. Changes reach the calendar
                  immediately.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    to={`/events/${event.id}/edit`}
                    size="sm"
                    icon={Pencil}
                    iconRight={false}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Trash2}
                    iconRight={false}
                    onClick={() => setConfirmOpen(true)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ) : null}

            <BookingPanel event={event} />
          </aside>
        </div>
      </Container>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Take this event off the calendar?"
        description={`${event.name} will be permanently removed from EventHub. Existing bookings and references may no longer resolve.`}
        confirmLabel="Delete event"
        loading={deleteEvent.isPending}
      />
    </article>
  )
}
