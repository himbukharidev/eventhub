import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Compass } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { Button } from '../components/ui/Button'
import { PosterArt } from '../components/events/PosterArt'

export default function NotFoundPage() {
  useDocumentTitle('Page not found')
  const { isAuthenticated } = useAuth()

  return (
    <section className="not-found page-enter">
      <div className="page-container not-found__inner">
        <div className="not-found__copy">
          <p className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            404 / Off the guest list
          </p>
          <p className="not-found__code" aria-hidden="true">
            4<span>0</span>4
          </p>
          <h1>
            This room does not <em>exist.</em>
          </h1>
          <p className="not-found__lede">
            The address may have moved, the event may have ended, or the link was
            never quite right. The calendar is still full of other doors.
          </p>

          <div className="not-found__actions">
            <Button to={isAuthenticated ? '/events' : '/'} icon={ArrowUpRight}>
              {isAuthenticated ? 'Browse the calendar' : 'Back to EventHub'}
            </Button>
            <Link to="/" className="not-found__link">
              <ArrowLeft size={14} aria-hidden="true" />
              Front page
            </Link>
          </div>

          <div className="not-found__hint">
            <Compass size={15} aria-hidden="true" />
            <span>Looking for a ticket? Sign in and check your dashboard.</span>
          </div>
        </div>

        <div className="not-found__visual" aria-hidden="true">
          <div className="not-found__poster not-found__poster--back">
            <PosterArt category="WORKSHOP" title="Lost and Found" tone="paper" />
          </div>
          <div className="not-found__poster not-found__poster--front">
            <PosterArt category="EXHIBITION" title="No Such Room" tone="ink" />
            <span className="not-found__stamp">Admit no one</span>
          </div>
          <span className="not-found__orbit" />
        </div>
      </div>
    </section>
  )
}
