import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useCreateEvent } from '../hooks/useEventMutations'
import { ApiError } from '../lib/api'
import { Button } from '../components/ui/Button'
import { EventForm } from '../components/events/EventForm'

export default function CreateEventPage() {
  useDocumentTitle('Host an event')
  const createEvent = useCreateEvent()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [serverError, setServerError] = useState('')

  const handleSubmit = async (payload) => {
    setServerError('')

    try {
      const created = await createEvent.mutateAsync(payload)
      toast({
        variant: 'success',
        title: 'Your event is live',
        message: `${payload.eventName} is now on the EventHub calendar.`,
      })
      navigate(created?.id ? `/events/${created.id}` : '/dashboard?tab=hosting', {
        replace: true,
      })
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'The event could not be published. Please try again.',
      )
    }
  }

  return (
    <div className="event-editor page-enter">
      <header className="page-container event-editor__header">
        <Link to="/dashboard?tab=hosting" className="event-editor__back">
          <ArrowLeft size={14} aria-hidden="true" />
          Hosting dashboard
        </Link>

        <div className="event-editor__heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Host desk / New listing
            </p>
            <h1>
              Set the <em>room.</em>
            </h1>
            <p>
              A good listing does three things: names the feeling, sets the scene
              and makes the next step obvious. The rest is details.
            </p>
          </div>

          <div className="event-editor__aside-note">
            <Sparkles size={18} strokeWidth={1.8} aria-hidden="true" />
            <span>
              Published events appear on the calendar and in your hosting
              dashboard.
            </span>
          </div>
        </div>
      </header>

      <div className="page-container">
        <EventForm
          mode="create"
          onSubmit={handleSubmit}
          submitting={createEvent.isPending}
          serverError={serverError}
          onDismissError={() => setServerError('')}
        />
      </div>

      <div className="page-container event-editor__foot">
        <p>Need to change something later? Every listing can be edited from your dashboard.</p>
        <Button to="/events" variant="ghost" size="sm">
          See the public calendar
        </Button>
      </div>
    </div>
  )
}
