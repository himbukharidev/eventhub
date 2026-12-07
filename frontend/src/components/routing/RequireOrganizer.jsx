import { Navigate, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { Container } from '../ui/Container'

export function RequireOrganizer({ children }) {
  const { isAuthenticated, isOrganizer } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}${location.hash}` }}
      />
    )
  }

  if (!isOrganizer) {
    return (
      <Container as="section" className="section page-enter">
        <div className="access-denied">
          <EmptyState
            icon={ShieldAlert}
            title="This area is for organizers"
            description="Your account is set up as an attendee. Create an organizer account if you would like to publish events on EventHub."
            action={
              <div className="access-denied__actions">
                <Button to="/dashboard">Go to your dashboard</Button>
                <Button to="/events" variant="secondary">
                  Browse events
                </Button>
              </div>
            }
          />
        </div>
      </Container>
    )
  }

  return children
}
