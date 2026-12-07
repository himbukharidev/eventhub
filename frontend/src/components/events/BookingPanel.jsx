import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarCheck2,
  CircleAlert,
  Minus,
  Plus,
  Ticket,
  UsersRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useCreateBooking } from '../../hooks/useBookings'
import { ApiError } from '../../lib/api'
import { BOOKING_LIMITS } from '../../lib/constants'
import {
  formatBookingCode,
  formatNumber,
  formatPrice,
  formatTime,
  isPast,
} from '../../lib/format'
import { validateBookingQuantity } from '../../lib/validators'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { InlineAlert } from '../ui/InlineAlert'
import { cx } from '../../lib/cx'

function TicketShell({ children, className }) {
  return (
    <aside className={cx('relative isolate', className)} aria-label="Booking">
      <span
        className="absolute top-[46%] -left-3 z-20 h-6 w-6 rounded-full border border-ink/15 bg-paper"
        aria-hidden="true"
      />
      <span
        className="absolute top-[46%] -right-3 z-20 h-6 w-6 rounded-full border border-ink/15 bg-paper"
        aria-hidden="true"
      />
      <div className="relative overflow-hidden rounded-[1.75rem] border border-ink/20 bg-card p-5 shadow-raised sm:p-6">
        <span
          className="absolute top-0 left-6 h-1 w-12 rounded-b-full bg-ink"
          aria-hidden="true"
        />
        {children}
      </div>
    </aside>
  )
}

export function BookingPanel({ event }) {
  const { isAuthenticated, user } = useAuth()
  const { toast } = useToast()
  const createBooking = useCreateBooking()
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState(null)

  const ended = isPast(event.startTime)
  const isOwner =
    Boolean(event.organizer?.userName) &&
    event.organizer.userName.toLowerCase() === user?.username?.toLowerCase()
  const total = Math.max(0, Number(event.price) || 0) * quantity

  const adjustQuantity = (delta) => {
    setError('')
    setQuantity((current) =>
      Math.min(
        BOOKING_LIMITS.max,
        Math.max(BOOKING_LIMITS.min, Number(current) + delta),
      ),
    )
  }

  const handleQuantityChange = (value) => {
    setError('')
    const numeric = Number(value)
    setQuantity(Number.isFinite(numeric) ? numeric : '')
  }

  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault()
    setError('')

    const quantityError = validateBookingQuantity(quantity)
    if (quantityError) {
      setError(quantityError)
      return
    }

    try {
      const booking = await createBooking.mutateAsync({
        eventId: event.id,
        quantity: Number(quantity),
      })
      setConfirmation({
        reference: formatBookingCode(booking?.id),
        quantity: booking?.quantity ?? Number(quantity),
      })
      toast({
        variant: 'success',
        title: 'Your seat is reserved',
        message: 'The booking is now waiting in your dashboard.',
      })
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The booking could not be completed. Please try again.',
      )
    }
  }

  if (isOwner) {
    return (
      <TicketShell>
        <Badge variant="soft" icon={Ticket}>
          Host view
        </Badge>
        <h2 className="mt-4 font-heading text-[clamp(1.65rem,3vw,2.15rem)] leading-[1.02] tracking-[-0.035em] text-ink">
          You are hosting this one.
        </h2>
        <p className="mt-3 text-small leading-relaxed text-ink-muted">
          The guest list, capacity and listing details are managed from your
          dashboard. Attendees will see the booking panel here.
        </p>
        <Button to="/dashboard?tab=hosting" full icon={ArrowRight} className="mt-5">
          Manage this event
        </Button>
      </TicketShell>
    )
  }

  if (confirmation) {
    return (
      <TicketShell className="motion-safe:animate-[fade-up_360ms_var(--ease-out)_both]">
        <span
          className="grid h-14 w-14 place-items-center rounded-full bg-ink text-paper"
          aria-hidden="true"
        >
          <CalendarCheck2 size={25} strokeWidth={1.8} />
        </span>
        <Badge variant="ink" className="mt-4">
          Booking confirmed
        </Badge>
        <h2 className="mt-4 font-heading text-[clamp(1.8rem,3.2vw,2.35rem)] leading-[0.98] tracking-[-0.04em] text-ink">
          Your seat is saved.
        </h2>
        <p className="mt-3 text-small leading-relaxed text-ink-muted">
          {confirmation.quantity}{' '}
          {confirmation.quantity === 1 ? 'seat' : 'seats'} for {event.name}. Keep this
          reference close.
        </p>
        <div className="my-5 rounded-[1rem] border border-dashed border-ink/25 bg-paper/55 px-4 py-3">
          <span className="block text-[0.58rem] font-bold tracking-[0.08em] text-ink/60 uppercase">
            Booking reference
          </span>
          <strong className="mt-1 block text-[0.9rem] tracking-[0.08em] text-ink">
            {confirmation.reference}
          </strong>
        </div>
        <Button to="/dashboard" full icon={ArrowRight}>
          View my tickets
        </Button>
        <button
          type="button"
          className="mt-3 block min-h-9 w-full text-center text-[0.68rem] font-semibold text-ink/60 underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
          onClick={() => {
            setConfirmation(null)
            setQuantity(1)
          }}
        >
          Book more seats
        </button>
      </TicketShell>
    )
  }

  if (!isAuthenticated) {
    return (
      <TicketShell>
        <Badge variant="soft" icon={Ticket}>
          Reserve a seat
        </Badge>
        <h2 className="mt-4 font-heading text-[clamp(2rem,3.5vw,2.7rem)] leading-none tracking-[-0.04em] text-ink">
          {formatPrice(event.price)}
        </h2>
        <p className="mt-3 text-small leading-relaxed text-ink-muted">
          Sign in to choose your seats and keep the booking reference alongside
          every other ticket.
        </p>
        <Button to="/login" full icon={ArrowRight} className="mt-5">
          Sign in to book
        </Button>
      </TicketShell>
    )
  }

  return (
    <TicketShell>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Badge variant="soft" icon={Ticket}>
          {ended ? 'Sales closed' : 'Reserve your place'}
        </Badge>
        <span className="ml-auto shrink-0 text-right">
          <span className="block font-heading text-[1.65rem] leading-none tracking-[-0.035em] text-ink">
            {formatPrice(event.price)}
          </span>
          <span className="mt-1 block text-[0.58rem] font-semibold text-ink/60 uppercase">
            per seat
          </span>
        </span>
      </div>

      <p className="mt-4 flex flex-wrap items-center gap-1.5 text-[0.66rem] font-semibold text-ink-muted">
        <time dateTime={event.startTime}>{formatTime(event.startTime)}</time>
        <span className="h-1 w-1 rounded-full bg-ink/30" aria-hidden="true" />
        <span className="truncate">{event.venue || 'Venue to be announced'}</span>
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-[1rem] border border-ink/10 bg-paper/60 p-3">
        <div>
          <span className="block text-[0.56rem] font-bold tracking-[0.08em] text-ink/60 uppercase">
            Capacity
          </span>
          <strong className="mt-1 block text-[0.72rem] font-extrabold text-ink">
            {formatNumber(event.capacity)} guests
          </strong>
        </div>
        <div className="border-l border-ink/10 pl-3">
          <span className="block text-[0.56rem] font-bold tracking-[0.08em] text-ink/60 uppercase">
            Booking limit
          </span>
          <strong className="mt-1 block text-[0.72rem] font-extrabold text-ink">
            Up to {BOOKING_LIMITS.max}
          </strong>
        </div>
      </div>

      {ended ? (
        <>
          <p className="mt-4 text-small leading-relaxed text-ink-muted">
            Ticket sales have closed for this event. Browse the calendar for
            something still ahead.
          </p>
          <Button to="/events" full variant="secondary" icon={ArrowRight} className="mt-5">
            Find another event
          </Button>
        </>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="mt-4 border-y border-dashed border-ink/20 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="block text-[0.62rem] font-extrabold tracking-[0.09em] text-ink uppercase">
                  Seats
                </span>
                <span className="mt-1 inline-flex items-center gap-1.5 text-[0.62rem] text-ink/60">
                  <UsersRound size={13} aria-hidden="true" />
                  Up to {BOOKING_LIMITS.max} per booking
                </span>
              </div>

              <div className="flex shrink-0 items-center overflow-hidden rounded-chip border border-ink/20 bg-paper">
                <button
                  type="button"
                  className="grid h-11 w-11 place-items-center text-ink transition-colors hover:bg-ink/8 disabled:opacity-30"
                  onClick={() => adjustQuantity(-1)}
                  disabled={quantity <= BOOKING_LIMITS.min}
                  aria-label="Remove one seat"
                >
                  <Minus size={15} aria-hidden="true" />
                </button>
                <input
                  type="number"
                  min={BOOKING_LIMITS.min}
                  max={BOOKING_LIMITS.max}
                  inputMode="numeric"
                  value={quantity}
                  onChange={(event) => handleQuantityChange(event.target.value)}
                  onBlur={() => {
                    const numeric = Number(quantity)
                    if (!Number.isFinite(numeric)) setQuantity(1)
                  }}
                  aria-label="Number of seats"
                  className="h-11 w-11 border-x border-ink/10 bg-transparent text-center text-small font-extrabold text-ink outline-none [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  className="grid h-11 w-11 place-items-center text-ink transition-colors hover:bg-ink/8 disabled:opacity-30"
                  onClick={() => adjustQuantity(1)}
                  disabled={quantity >= BOOKING_LIMITS.max}
                  aria-label="Add one seat"
                >
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <dl className="py-4">
            <div className="flex items-baseline justify-between gap-3 text-small">
              <dt className="text-ink-muted">
                {formatPrice(event.price)} × {quantity || 0}{' '}
                {quantity === 1 ? 'seat' : 'seats'}
              </dt>
              <dd className="font-bold text-ink">{formatPrice(total)}</dd>
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-ink/10 pt-3">
              <dt className="text-[0.64rem] font-extrabold tracking-[0.08em] text-ink uppercase">
                Total
              </dt>
              <dd className="font-heading text-[1.55rem] leading-none tracking-[-0.03em] text-ink">
                {formatPrice(total)}
              </dd>
            </div>
          </dl>

          {error ? (
            <InlineAlert variant="error" title="Booking not completed" className="mb-3">
              {error}
            </InlineAlert>
          ) : null}

          <Button
            type="submit"
            full
            icon={ArrowRight}
            loading={createBooking.isPending}
          >
            Reserve {quantity || 0} {quantity === 1 ? 'seat' : 'seats'}
          </Button>

          <p className="mt-3 flex items-start gap-1.5 text-[0.59rem] leading-relaxed text-ink/60">
            <CircleAlert
              size={12}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            Seats are held against this account. You can review the booking in your
            dashboard.
          </p>
        </form>
      )}

      <div className="mt-4 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 border-t border-ink/10 pt-3.5 text-[0.6rem] text-ink/60">
        <span>Presented by</span>
        <strong className="text-[0.65rem] text-ink">
          {event.organizer?.userName || 'The EventHub community'}
        </strong>
        <Link
          to="/dashboard"
          className="ml-auto inline-flex min-h-6 items-center gap-1 text-[0.62rem] font-extrabold text-ink"
        >
          Your tickets
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>
    </TicketShell>
  )
}
