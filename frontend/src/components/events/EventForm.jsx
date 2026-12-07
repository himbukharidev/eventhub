import {
  ArrowRight,
  CalendarDays,
  CircleAlert,
  MapPin,
  Sparkles,
  Ticket,
  UsersRound,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm } from '../../hooks/useForm'
import {
  CATEGORIES,
  CATEGORY_META,
  EVENT_LIMITS,
} from '../../lib/constants'
import {
  formatPrice,
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from '../../lib/format'
import { validateEvent } from '../../lib/validators'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { InlineAlert } from '../ui/InlineAlert'
import {
  SelectField,
  TextAreaField,
  TextField,
} from '../ui/Field'
import { PosterArt } from './PosterArt'

function initialValuesFromEvent(event) {
  if (!event) {
    return {
      eventName: '',
      eventDescription: '',
      eventVenue: '',
      eventCategory: '',
      eventStartTime: '',
      eventCapacity: '',
      eventPrice: '',
    }
  }

  return {
    eventName: event.name ?? '',
    eventDescription: event.description ?? '',
    eventVenue: event.venue ?? '',
    eventCategory: event.category ?? '',
    eventStartTime: toDateTimeLocalValue(event.startTime),
    eventCapacity: event.capacity ? String(event.capacity) : '',
    eventPrice: event.price ? String(event.price) : '',
  }
}

export function EventForm({
  mode = 'create',
  event = null,
  onSubmit,
  submitting = false,
  serverError = '',
  onDismissError,
}) {
  const initialValues = useMemo(() => initialValuesFromEvent(event), [event])
  const {
    values,
    handleChange,
    handleBlur,
    showError,
    validateNow,
    submitted,
    isValid,
  } = useForm(initialValues, validateEvent)

  const [minDate] = useState(() =>
    toDateTimeLocalValue(new Date(Date.now() + 60_000)),
  )
  const previewCategory = values.eventCategory || 'OTHER'
  const meta = CATEGORY_META[previewCategory]
  const capacity = Number(values.eventCapacity)
  const price = Number(values.eventPrice)
  const potential = Number.isFinite(capacity * price) ? capacity * price : 0
  const hasPreview = Boolean(values.eventName || values.eventVenue)

  const handleSubmit = (submitEvent) => {
    submitEvent.preventDefault()
    if (!validateNow()) return

    onSubmit({
      eventName: values.eventName.trim(),
      eventDescription: values.eventDescription.trim(),
      eventVenue: values.eventVenue.trim(),
      eventCategory: values.eventCategory,
      eventStartTime: fromDateTimeLocalValue(values.eventStartTime),
      eventCapacity: Number(values.eventCapacity),
      eventPrice: Number(values.eventPrice),
    })
  }

  return (
    <form className="event-form" onSubmit={handleSubmit} noValidate>
      <div className="event-form__main">
        {serverError ? (
          <InlineAlert variant="error" title="The server did not save this event">
            {serverError}
            {onDismissError ? (
              <button
                type="button"
                className="event-form__dismiss"
                onClick={onDismissError}
              >
                Dismiss
              </button>
            ) : null}
          </InlineAlert>
        ) : null}

        {submitted && !isValid ? (
          <InlineAlert variant="info" title="A few details still need attention">
            Check the highlighted fields below. The EventHub API sets strict limits
            on names, descriptions, capacity and price.
          </InlineAlert>
        ) : null}

        <section className="event-form__section">
          <div className="event-form__section-head">
            <span className="event-form__section-index">01</span>
            <div>
              <h2>The headline</h2>
              <p>Give the room a name and a reason to show up.</p>
            </div>
          </div>

          <div className="event-form__fields">
            <TextField
              label="Event name"
              name="eventName"
              placeholder="e.g. After Hours: Live at the Warehouse"
              value={values.eventName}
              onChange={handleChange}
              onBlur={handleBlur}
              error={showError('eventName')}
              hint={`${EVENT_LIMITS.nameMax} characters max`}
              maxLength={EVENT_LIMITS.nameMax}
              required
            />

            <TextAreaField
              label="Short description"
              name="eventDescription"
              placeholder="One crisp sentence about the night..."
              value={values.eventDescription}
              onChange={handleChange}
              onBlur={handleBlur}
              error={showError('eventDescription')}
              hint={`${EVENT_LIMITS.descriptionMin}–${EVENT_LIMITS.descriptionMax} characters`}
              maxLength={EVENT_LIMITS.descriptionMax}
              showCount
              required
            />

            <SelectField
              label="Category"
              name="eventCategory"
              value={values.eventCategory}
              onChange={handleChange}
              onBlur={handleBlur}
              error={showError('eventCategory')}
              required
            >
              <option value="">Choose a category</option>
              {CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </SelectField>
          </div>
        </section>

        <section className="event-form__section">
          <div className="event-form__section-head">
            <span className="event-form__section-index">02</span>
            <div>
              <h2>The room</h2>
              <p>Where are we going, and when do the doors open?</p>
            </div>
          </div>

          <div className="event-form__fields event-form__fields--split">
            <TextField
              label="Venue"
              name="eventVenue"
              icon={MapPin}
              placeholder="e.g. The Warehouse, Lahore"
              value={values.eventVenue}
              onChange={handleChange}
              onBlur={handleBlur}
              error={showError('eventVenue')}
              required
            />

            <TextField
              label="Date and start time"
              name="eventStartTime"
              type="datetime-local"
              min={minDate}
              value={values.eventStartTime}
              onChange={handleChange}
              onBlur={handleBlur}
              error={showError('eventStartTime')}
              hint="Local time"
              required
            />
          </div>
        </section>

        <section className="event-form__section">
          <div className="event-form__section-head">
            <span className="event-form__section-index">03</span>
            <div>
              <h2>The numbers</h2>
              <p>Set the size of the room and the price of a seat.</p>
            </div>
          </div>

          <div className="event-form__fields event-form__fields--split">
            <TextField
              label="Capacity"
              name="eventCapacity"
              type="number"
              inputMode="numeric"
              min={EVENT_LIMITS.capacityMin}
              max={EVENT_LIMITS.capacityMax}
              step="1"
              placeholder="e.g. 250"
              value={values.eventCapacity}
              onChange={handleChange}
              onBlur={handleBlur}
              error={showError('eventCapacity')}
              hint={`${EVENT_LIMITS.capacityMin}–${EVENT_LIMITS.capacityMax} guests`}
              required
            />

            <TextField
              label="Price per seat"
              name="eventPrice"
              type="number"
              inputMode="numeric"
              min={EVENT_LIMITS.priceMin}
              max={EVENT_LIMITS.priceMax}
              step="1"
              placeholder={`${EVENT_LIMITS.priceMin} – ${EVENT_LIMITS.priceMax}`}
              value={values.eventPrice}
              onChange={handleChange}
              onBlur={handleBlur}
              error={showError('eventPrice')}
              hint={`${formatPrice(EVENT_LIMITS.priceMin)}–${formatPrice(EVENT_LIMITS.priceMax)}`}
              required
            />
          </div>

          <div className="event-form__revenue">
            <span>
              <Ticket size={15} aria-hidden="true" />
              Potential room value at full capacity
            </span>
            <strong>{formatPrice(potential)}</strong>
          </div>
        </section>

        <div className="event-form__actions">
          <Button
            type="submit"
            size="lg"
            icon={ArrowRight}
            loading={submitting}
          >
            {mode === 'edit' ? 'Save changes' : 'Publish to the calendar'}
          </Button>
          <Button
            to={event ? `/events/${event.id}` : '/dashboard?tab=hosting'}
            variant="ghost"
          >
            Cancel
          </Button>
          <p className="event-form__api-note">
            <CircleAlert size={13} aria-hidden="true" />
            Fields follow the EventHub API validation rules exactly.
          </p>
        </div>
      </div>

      <aside className="event-form__aside">
        <div className="event-form__preview">
          <div className="event-form__preview-art">
            <PosterArt
              category={previewCategory}
              title={values.eventName || 'Your event'}
              tone="ink"
            />
            {values.eventCategory ? (
              <Badge variant="inverse" className="event-form__preview-badge">
                {meta?.singular ?? 'Event'}
              </Badge>
            ) : null}
          </div>

          <div className="event-form__preview-body">
            <p className="eyebrow">Live preview</p>
            <h3>{hasPreview ? values.eventName || 'Name your event' : 'Your event, taking shape'}</h3>
            <dl>
              <div>
                <dt>
                  <CalendarDays size={14} aria-hidden="true" />
                  When
                </dt>
                <dd>
                  {values.eventStartTime
                    ? new Intl.DateTimeFormat('en-PK', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                        hour: 'numeric',
                        minute: '2-digit',
                      }).format(new Date(values.eventStartTime))
                    : 'Choose a date'}
                </dd>
              </div>
              <div>
                <dt>
                  <MapPin size={14} aria-hidden="true" />
                  Where
                </dt>
                <dd>{values.eventVenue || 'Add the venue'}</dd>
              </div>
              <div>
                <dt>
                  <UsersRound size={14} aria-hidden="true" />
                  Room
                </dt>
                <dd>{capacity > 0 ? `${capacity} guests` : 'Set the capacity'}</dd>
              </div>
              <div>
                <dt>
                  <Ticket size={14} aria-hidden="true" />
                  Seat
                </dt>
                <dd>{price > 0 ? formatPrice(price) : 'Set the price'}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="event-form__guide">
          <p className="eyebrow">
            <Sparkles size={13} aria-hidden="true" />
            A good listing
          </p>
          <ul>
            <li>Lead with the feeling, not the logistics.</li>
            <li>Keep the description inside the server limit.</li>
            <li>Check the date twice. The calendar is unforgiving.</li>
            <li>Capacity and price are both enforced by the API.</li>
          </ul>
        </div>
      </aside>
    </form>
  )
}
