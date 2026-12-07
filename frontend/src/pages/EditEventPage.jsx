import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CircleAlert, FileQuestion, LockKeyhole } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEvent } from '../hooks/useEvents'
import { useUpdateEvent } from '../hooks/useEventMutations'
import { ApiError } from '../lib/api'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { PageLoader } from '../components/ui/PageLoader'
import { EventForm } from '../components/events/EventForm'

export default function EditEventPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const updateEvent = useUpdateEvent()
  const [serverError, setServerError] = useState('')

  const {
    data: event,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useEvent(id)

  useDocumentTitle(event ? `Edit ${event.name}` : 'Edit event')

  const isOwner =
    !event?.organizer?.userName ||
    event.organizer.userName.toLowerCase() === user?.username?.toLowerCase()

  const handleSubmit = async (payload) => {
    setServerError('')

    try {
      const updated = await updateEvent.mutateAsync({ id, payload })
      toast({
        variant: 'success',
        title: 'Listing updated',
        message: `${payload.eventName} has been saved to the calendar.`,
      })
      navigate(updated?.id ? `/events/${updated.id}` : `/events/${id}`, {
        replace: true,
      })
    } catch (requestError) {
      setServerError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The changes could not be saved. Please try again.',
      )
    }
  }

  if (isLoading && !event) {
    return (
      <div className="event-editor">
        <PageLoader label="Loading your event" />
      </div>
    )
  }

  if (isError && !event) {
    const notFound = error instanceof ApiError && error.status === 404

    return (
      <section className="page-container section page-enter">
        <EmptyState
          icon={notFound ? FileQuestion : CircleAlert}
          title={notFound ? 'That listing could not be found' : 'The listing did not load'}
          description={
            notFound
              ? 'The event may have been removed, or it sits outside the current API page.'
              : 'The event service did not answer. Check the connection and try again.'
          }
          action={
            <div className="event-detail__error-actions">
              <Button to="/dashboard?tab=hosting" variant="secondary">
                Back to hosting
              </Button>
              {!notFound ? (
                <Button onClick={() => refetch()} loading={isFetching}>
                  Try again
                </Button>
              ) : null}
            </div>
          }
        />
      </section>
    )
  }

  if (event && !isOwner) {
    return (
      <section className="page-container section page-enter">
        <div className="access-denied">
          <EmptyState
            icon={LockKeyhole}
            title="This listing belongs to another host"
            description="Only the organizer who published an event can edit its details. Head back to your own hosting dashboard."
            action={
              <Button to="/dashboard?tab=hosting" icon={ArrowLeft} iconRight={false}>
                My hosted events
              </Button>
            }
          />
        </div>
      </section>
    )
  }

  if (!event) return null

  return (
    <div className="event-editor page-enter">
      <header className="page-container event-editor__header">
        <Link to={`/events/${event.id}`} className="event-editor__back">
          <ArrowLeft size={14} aria-hidden="true" />
          Back to the listing
        </Link>

        <div className="event-editor__heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Host desk / Edit listing
            </p>
            <h1>
              Refine the <em>room.</em>
            </h1>
            <p>
              Update the details below. Changes reach the public calendar as soon as
              the server accepts them.
            </p>
          </div>

          <div className="event-editor__aside-note">
            <span>
              Editing <strong>{event.name}</strong>
            </span>
          </div>
        </div>
      </header>

      <div className="page-container">
        <EventForm
          key={`edit-${event.id}`}
          mode="edit"
          event={event}
          onSubmit={handleSubmit}
          submitting={updateEvent.isPending}
          serverError={serverError}
          onDismissError={() => setServerError('')}
        />
      </div>

      <div className="page-container event-editor__foot">
        <p>Deleting an event is permanent and lives on the listing page.</p>
        <Button to={`/events/${event.id}`} variant="ghost" size="sm">
          Review listing
        </Button>
      </div>
    </div>
  )
}
