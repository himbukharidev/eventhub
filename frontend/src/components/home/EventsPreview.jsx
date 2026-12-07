import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, CircleAlert, Lock, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useEvents } from '../../hooks/useEvents'
import { IMAGE_PATHS } from '../../lib/constants'
import { isPast } from '../../lib/format'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { Reveal } from '../ui/Reveal'
import { Container } from '../ui/Container'
import { PosterArt } from '../events/PosterArt'
import { SmartImage } from '../events/SmartImage'
import { SectionKicker } from './SectionKicker'
import {
  HomeEventProgramme,
  HomeEventProgrammeSkeleton,
} from './HomeEventProgramme'

export function EventsPreview() {
  const { isAuthenticated } = useAuth()
  const { data, isLoading, isError, refetch } = useEvents({ enabled: isAuthenticated })

  const upcoming = useMemo(() => {
    const items = data?.items ?? []
    return items
      .filter((event) => !isPast(event.startTime))
      .sort((left, right) => new Date(left.startTime) - new Date(right.startTime))
      .slice(0, 3)
  }, [data])

  return (
    <section className="section border-b border-ink/10" id="events">
      <Container>
        <Reveal>
          <div className="mb-9 grid gap-6 md:mb-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="max-w-[720px]">
              <SectionKicker index="01">On the calendar</SectionKicker>
              <h2 className="mt-4 max-w-[13ch] font-heading text-[clamp(2.55rem,4.5vw,4.35rem)] leading-[0.96] tracking-[-0.04em] text-ink">
                Happening soon, <em>near you.</em>
              </h2>
              <p className="mt-4 max-w-[54ch] text-body leading-relaxed text-ink-muted">
                A tight edit of what is coming up — the kind of events you text a friend
                about.
              </p>
            </div>
            {isAuthenticated ? (
              <div className="shrink-0 pb-1">
                <Button to="/events" variant="secondary" icon={ArrowUpRight}>
                  View all events
                </Button>
              </div>
            ) : null}
          </div>
        </Reveal>

        {!isAuthenticated ? (
          <Reveal delay={80}>
            <div className="grid overflow-hidden rounded-[2rem] border border-ink/15 bg-card lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
              <div className="relative min-h-[280px] overflow-hidden bg-ink sm:min-h-[340px]">
                <SmartImage
                  src={IMAGE_PATHS.heroPrimary}
                  alt=""
                  fallback={
                    <PosterArt
                      category="CONCERT"
                      title="Members Only"
                      tone="ink"
                      className="absolute inset-0"
                    />
                  }
                  className="absolute inset-0"
                  loading="lazy"
                />
                <span className="absolute bottom-5 left-5 z-10 inline-flex items-center gap-1.5 rounded-chip border border-paper/25 bg-paper/10 px-3 py-1.5 text-[0.6rem] font-bold tracking-[0.08em] uppercase text-paper backdrop-blur-sm">
                  <Lock size={12} strokeWidth={2.1} aria-hidden="true" />
                  Private calendar
                </span>
              </div>

              <div className="flex flex-col items-start justify-center p-6 sm:p-9 lg:p-[clamp(2.5rem,5vw,4.25rem)]">
                <Badge variant="soft">Members only</Badge>
                <h3 className="mt-4 max-w-[14ch] font-heading text-[clamp(2.1rem,3.6vw,3.35rem)] leading-[0.98] tracking-[-0.04em] text-ink">
                  The good stuff is one sign-in away.
                </h3>
                <p className="mt-4 max-w-[48ch] text-small leading-relaxed text-ink-muted">
                  The EventHub API keeps its event calendar behind an account. Sign in
                  or create a free profile to see what is on, book a seat and keep every
                  ticket in one place.
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <Button to="/login" icon={ArrowUpRight}>
                    Sign in
                  </Button>
                  <Button to="/register" variant="secondary">
                    Create an account
                  </Button>
                </div>
                <p className="mt-5 text-[0.7rem] text-ink/70">
                  Already have tickets? They will be waiting in your dashboard.
                </p>
              </div>
            </div>
          </Reveal>
        ) : isLoading ? (
          <HomeEventProgrammeSkeleton />
        ) : isError ? (
          <EmptyState
            icon={CircleAlert}
            title="The calendar did not load"
            description="The server did not answer with the event list. Check that the Spring Boot API is running, then try again."
            action={
              <Button onClick={() => refetch()} loading={false}>
                Try again
              </Button>
            }
          />
        ) : upcoming.length > 0 ? (
          <Reveal delay={80}>
            <HomeEventProgramme events={upcoming} />
          </Reveal>
        ) : (
          <EmptyState
            icon={CalendarDays}
            title="No upcoming events just yet"
            description="Nothing is scheduled on the current page of the calendar. Browse everything listed, or check back soon — hosts are always adding something new."
            action={
              <Button to="/events" icon={ArrowUpRight}>
                Browse events
              </Button>
            }
          />
        )}

        {isAuthenticated ? (
          <Reveal
            delay={140}
            className="mt-8 flex flex-col gap-3 border-t border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="inline-flex items-start gap-2 text-[0.72rem] leading-relaxed text-ink/70">
              <Sparkles size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              The API currently returns the latest ten events. Hosts can publish new
              gatherings from their dashboard.
            </p>
            <Link
              to="/events"
              className="inline-flex shrink-0 items-center gap-1 text-[0.72rem] font-extrabold text-ink transition-[gap] duration-200 hover:gap-2"
            >
              See the full calendar
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </Reveal>
        ) : null}
      </Container>
    </section>
  )
}
