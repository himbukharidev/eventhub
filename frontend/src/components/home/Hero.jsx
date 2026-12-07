import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Search,
  Sparkles,
  Ticket,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useEvents } from '../../hooks/useEvents'
import { useTypewriter } from '../../hooks/useTypewriter'
import { useFollowCursor } from '../../hooks/useFollowCursor'
import { CATEGORIES, IMAGE_PATHS } from '../../lib/constants'
import { formatDate, formatPrice, formatTime, isPast } from '../../lib/format'
import { MEDIA_FLAGS } from '../../lib/media'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Container } from '../ui/Container'
import { PosterArt } from '../events/PosterArt'
import { SmartImage } from '../events/SmartImage'

const HERO_WORDS = ['unforgettable.', 'unexpected.', 'unmissable.', 'alive.']
const QUICK_LINKS = CATEGORIES.slice(0, 3)

export function Hero() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const heroRef = useRef(null)
  const [query, setQuery] = useState('')

  const { text } = useTypewriter(HERO_WORDS)
  useFollowCursor(heroRef)

  const { data } = useEvents({ enabled: isAuthenticated })

  const nextEvent = useMemo(() => {
    const items = data?.items ?? []
    return (
      items
        .filter((event) => !isPast(event.startTime))
        .sort((left, right) => new Date(left.startTime) - new Date(right.startTime))[0] ??
      null
    )
  }, [data])

  const handleSearch = (event) => {
    event.preventDefault()
    const term = query.trim()
    navigate(term ? `/events?q=${encodeURIComponent(term)}` : '/events')
  }

  return (
    <section className="home-hero relative isolate overflow-hidden border-b border-ink/10" ref={heroRef}>
      <span className="home-hero__wash" aria-hidden="true" />
      <div className="home-hero__watermark-wrap" aria-hidden="true">
        <span className="home-hero__watermark">GATHER</span>
      </div>

      <Container className="relative z-10 grid gap-9 pt-9 pb-7 sm:pt-12 sm:pb-8 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:items-center lg:gap-[clamp(2rem,5vw,5.5rem)] lg:pt-[clamp(3rem,6vw,5.5rem)] lg:pb-9">
        <div className="relative z-10 max-w-[720px] lg:pb-4">
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[0.68rem] font-bold tracking-[0.14em] text-ink/70 uppercase">
            <Sparkles size={13} strokeWidth={2.2} aria-hidden="true" />
            Curated culture, one calendar
            <span className="h-1 w-1 rounded-full bg-ink/55" aria-hidden="true" />
          </p>

          <h1 className="mt-5 max-w-[13ch] font-heading text-[clamp(2.9rem,8.1vw,6.9rem)] leading-[0.9] tracking-[-0.045em] text-ink">
            <span className="sr-only">Make room for the unforgettable.</span>
            <span aria-hidden="true">
              <span className="block">Make room for the</span>
              <span className="home-hero__type-line mt-1 flex items-baseline">
                <em className="home-hero__typed">{text || '\u00A0'}</em>
                <span className="home-hero__caret" aria-hidden="true" />
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-[53ch] text-[clamp(0.94rem,0.9rem+0.24vw,1.08rem)] leading-[1.75] text-ink-muted">
            Concerts, conferences, workshops, match days and exhibitions — the
            gatherings worth leaving the house for, gathered in one considered place.
          </p>

          <form
            className="mt-7 flex max-w-[560px] items-center gap-3 rounded-chip border border-ink/20 bg-card py-1.5 pr-1.5 pl-4 shadow-card transition-[border-color,background-color,box-shadow] duration-200 focus-within:border-ink focus-within:bg-paper focus-within:shadow-raised"
            onSubmit={handleSearch}
            role="search"
          >
            <Search
              size={18}
              strokeWidth={1.9}
              className="shrink-0 text-ink/70"
              aria-hidden="true"
            />
            <label className="sr-only" htmlFor="hero-search">
              Search events
            </label>
            <input
              id="hero-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search a mood, a venue, a night out..."
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent py-2 text-[0.86rem] text-ink outline-none placeholder:text-ink/70"
            />
            <button
              type="submit"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-paper transition-[background-color,transform] duration-200 hover:rotate-[-8deg] hover:bg-ink/90 sm:h-11 sm:w-11"
              aria-label="Search events"
            >
              <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.75rem]">
            <span className="text-[0.6rem] font-bold tracking-[0.12em] text-ink/70 uppercase">
              Popular
            </span>
            {QUICK_LINKS.map((category) => (
              <Link
                key={category.value}
                to={`/events?category=${category.value}`}
                className="font-semibold text-ink/70 underline-offset-4 transition-colors hover:text-ink hover:underline"
              >
                {category.label}
              </Link>
            ))}
            <Link
              to="/events"
              className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 transition-colors hover:decoration-ink"
            >
              All events
            </Link>
          </div>

          <div className="mt-7 grid gap-2.5 border-t border-ink/10 pt-4 text-[0.7rem] font-medium text-ink/70 sm:flex sm:flex-wrap sm:items-center sm:gap-x-6">
            <span className="inline-flex items-center gap-1.5">
              <Ticket size={14} strokeWidth={1.9} className="text-ink/70" aria-hidden="true" />
              One guest list
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={14} strokeWidth={1.9} className="text-ink/70" aria-hidden="true" />
              Made for your city
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles size={14} strokeWidth={1.9} className="text-ink/70" aria-hidden="true" />
              Hand-picked weekly
            </span>
          </div>
        </div>

        <div className="home-hero__stage relative mx-auto w-full max-w-[540px]">
          <div className="home-hero__stage-inner relative aspect-[5/6] sm:aspect-[4/4.5] lg:aspect-[5/6]">
            <div className="home-hero__poster home-hero__poster--main absolute inset-y-0 right-0 z-20 w-[73%] overflow-hidden rounded-t-[999px] rounded-b-[1.15rem] border border-ink/20 bg-surface-2 shadow-overlay">
              <SmartImage
                src={MEDIA_FLAGS.heroImages ? IMAGE_PATHS.heroPrimary : null}
                alt=""
                fallback={<PosterArt category="CONCERT" title="After Hours" tone="ink" />}
                className="h-full w-full"
                loading="eager"
              />
              <div className="absolute right-5 bottom-5 z-10 hidden flex-col gap-1 text-right text-paper sm:flex">
                <span className="text-[0.58rem] font-bold tracking-[0.17em] opacity-65 uppercase">
                  This season
                </span>
                <strong className="font-heading text-[1.5rem] leading-none tracking-[-0.03em]">
                  After hours
                </strong>
              </div>
            </div>

            <aside
              className="home-hero__ticket absolute bottom-0 left-0 z-30 flex w-[84%] max-w-[390px] flex-col gap-2.5 rounded-[1.15rem] border border-ink/20 bg-card p-4 shadow-overlay sm:w-[78%] sm:p-5 lg:w-[70%]"
              aria-label="Next event preview"
            >
              <div className="flex items-center justify-between gap-3">
                <Badge variant="soft" icon={Sparkles}>
                  {nextEvent ? 'Next up' : isAuthenticated ? 'The calendar' : 'Members only'}
                </Badge>
                <span className="text-[0.55rem] font-bold tracking-[0.14em] text-ink/70">
                  EH / {String(nextEvent?.id ?? '000').padStart(3, '0')}
                </span>
              </div>

              {nextEvent ? (
                <>
                  <p className="mt-1 flex flex-wrap items-center gap-1 text-[0.64rem] font-bold tracking-[0.04em] text-ink/70 uppercase">
                    {formatDate(nextEvent.startTime, { day: '2-digit', month: 'short' })}
                    <span aria-hidden="true">·</span>
                    {formatTime(nextEvent.startTime)}
                  </p>
                  <h3 className="line-clamp-2 font-heading text-[clamp(1.2rem,2vw,1.55rem)] leading-[1.05] tracking-[-0.025em] text-ink">
                    {nextEvent.name}
                  </h3>
                  <p className="flex items-center gap-1.5 text-[0.66rem] leading-relaxed text-ink/70">
                    <MapPin size={12} strokeWidth={2} aria-hidden="true" />
                    <span className="truncate">{nextEvent.venue}</span>
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-3 border-t border-dashed border-ink/20 pt-3">
                    <span className="text-[0.78rem] font-extrabold text-ink">
                      {formatPrice(nextEvent.price)}
                      <span className="ml-1 text-[0.6rem] font-medium text-ink/70">/ seat</span>
                    </span>
                    <Link
                      to={`/events/${nextEvent.id}`}
                      className="inline-flex items-center gap-1 text-[0.65rem] font-extrabold text-ink underline decoration-ink/40 underline-offset-4 transition-[gap] duration-200 hover:gap-2"
                    >
                      Reserve
                      <ArrowUpRight size={13} strokeWidth={2.4} aria-hidden="true" />
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="mt-1 font-heading text-[clamp(1.25rem,2.1vw,1.6rem)] leading-[1.04] tracking-[-0.025em] text-ink">
                    {isAuthenticated
                      ? 'Your next great night is being planned.'
                      : 'A better night out is one sign-in away.'}
                  </h3>
                  <p className="text-[0.7rem] leading-relaxed text-ink/70">
                    {isAuthenticated
                      ? 'Fresh events appear here the moment hosts publish them.'
                      : 'The EventHub calendar opens up once you have an account.'}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-3 border-t border-dashed border-ink/20 pt-3">
                    <Link
                      to={isAuthenticated ? '/events' : '/register'}
                      className="inline-flex items-center gap-1 text-[0.65rem] font-extrabold text-ink underline decoration-ink/40 underline-offset-4 transition-[gap] duration-200 hover:gap-2"
                    >
                      {isAuthenticated ? 'Browse the calendar' : 'Create a free account'}
                      <ArrowUpRight size={13} strokeWidth={2.4} aria-hidden="true" />
                    </Link>
                  </div>
                </>
              )}
            </aside>

            <div className="home-hero__seal hidden sm:grid" aria-hidden="true">
              <svg viewBox="0 0 100 100">
                <defs>
                  <path
                    id="hero-seal-path"
                    d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                  />
                </defs>
                <text>
                  <textPath href="#hero-seal-path">CURATED EVENTS · LIVE CULTURE ·</textPath>
                </text>
              </svg>
              <Sparkles size={18} strokeWidth={1.8} />
            </div>
          </div>
        </div>
      </Container>

      <Container className="relative z-10 flex flex-col gap-3 border-t border-ink/10 py-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex items-center gap-2.5 text-[0.6rem] font-bold tracking-[0.13em] text-ink/70 uppercase">
          <span className="home-hero__scroll-line" aria-hidden="true" />
          Scroll to find your next room
        </span>
        {!isAuthenticated ? (
          <p className="text-[0.72rem] text-ink/70">
            New to EventHub?
            <Link
              to="/register"
              className="ml-1.5 font-extrabold text-ink underline decoration-ink/40 underline-offset-4"
            >
              Create an account
            </Link>
          </p>
        ) : (
          <Button to="/events" variant="ghost" size="sm" icon={ArrowUpRight}>
            View the full calendar
          </Button>
        )}
      </Container>
    </section>
  )
}
