import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CircleAlert,
  Lock,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEvents } from '../hooks/useEvents'
import {
  CATEGORIES,
  CATEGORY_META,
  CATEGORY_VALUES,
} from '../lib/constants'
import { CATEGORY_ICONS } from '../lib/icons'
import { isPast } from '../lib/format'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { EmptyState } from '../components/ui/EmptyState'
import { EventGrid } from '../components/events/EventGrid'
import { CategoryPills } from '../components/events/CategoryPills'
import { PosterArt } from '../components/events/PosterArt'

function sortForCalendar(events) {
  return [...events].sort((left, right) => {
    const leftPast = isPast(left.startTime)
    const rightPast = isPast(right.startTime)

    if (leftPast !== rightPast) return leftPast ? 1 : -1

    const leftTime = new Date(left.startTime ?? 0).getTime()
    const rightTime = new Date(right.startTime ?? 0).getTime()
    return leftPast ? rightTime - leftTime : leftTime - rightTime
  })
}

function filterByTerm(events, term) {
  const needle = term.trim().toLowerCase()
  if (!needle) return events

  return events.filter((event) =>
    [event.name, event.venue, event.description, CATEGORY_META[event.category]?.label]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(needle)),
  )
}

function SearchForm({
  searchDraft,
  setSearchDraft,
  handleSearch,
  clearSearch,
}) {
  return (
    <form
      className="flex min-h-[54px] w-full min-w-0 flex-1 items-center gap-2 rounded-chip border border-ink/15 bg-paper py-1.5 pr-1.5 pl-3.5 transition-[border-color,box-shadow] duration-200 focus-within:border-ink focus-within:ring-4 focus-within:ring-ink/10 sm:gap-3 sm:pl-4"
      onSubmit={handleSearch}
      role="search"
    >
      <Search size={17} className="shrink-0 text-ink/55" aria-hidden="true" />
      <label className="sr-only" htmlFor="events-search">
        Search the calendar
      </label>
      <input
        id="events-search"
        type="search"
        value={searchDraft}
        onChange={(event) => setSearchDraft(event.target.value)}
        placeholder="Search a name, venue or mood..."
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent py-2 text-small text-ink outline-none placeholder:text-ink/45"
      />
      {searchDraft ? (
        <button
          type="button"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink/55 transition-colors hover:bg-ink/8 hover:text-ink"
          onClick={clearSearch}
          aria-label="Clear search"
        >
          <X size={15} aria-hidden="true" />
        </button>
      ) : null}
      <button
        type="submit"
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-chip bg-ink px-3.5 text-[0.68rem] font-extrabold text-paper transition-colors hover:bg-ink/85 sm:px-4"
      >
        Search
        <ArrowUpRight size={13} strokeWidth={2.4} aria-hidden="true" />
      </button>
    </form>
  )
}

function PastToggle({ includePast, setIncludePast }) {
  return (
    <label className="flex min-h-[54px] shrink-0 cursor-pointer items-center justify-between gap-3 rounded-chip border border-ink/15 bg-paper/60 px-4 py-2 text-small font-semibold text-ink-muted transition-colors hover:border-ink/30 sm:min-w-[190px]">
      <span className="inline-flex items-center gap-2">
        <CalendarDays size={15} strokeWidth={2} aria-hidden="true" />
        Include past
      </span>
      <span className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-chip border border-ink/20 bg-paper p-0.5">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={includePast}
          onChange={(event) => setIncludePast(event.target.checked)}
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-chip transition-colors duration-200 peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
        />
        <span
          aria-hidden="true"
          className="relative z-10 h-[18px] w-[18px] rounded-full bg-ink/35 transition-[transform,background-color] duration-200 ease-brand peer-checked:translate-x-[22px] peer-checked:bg-paper"
        />
      </span>
    </label>
  )
}

export default function EventsPage() {
  useDocumentTitle('The calendar')
  const { isAuthenticated } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [includePast, setIncludePast] = useState(false)

  const query = searchParams.get('q') ?? ''
  const requestedCategory = String(searchParams.get('category') ?? '').toUpperCase()
  const activeCategory = CATEGORY_VALUES.includes(requestedCategory)
    ? requestedCategory
    : 'ALL'

  const [searchDraftState, setSearchDraftState] = useState({
    query,
    value: query,
  })
  const searchDraft =
    searchDraftState.query === query ? searchDraftState.value : query
  const setSearchDraft = (value) => setSearchDraftState({ query, value })

  const { data, isLoading, isError, refetch, isFetching } = useEvents({
    enabled: isAuthenticated,
  })

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([key, value]) => {
      if (!value) next.delete(key)
      else next.set(key, value)
    })
    setSearchParams(next)
  }

  const events = useMemo(() => data?.items ?? [], [data])

  const termFiltered = useMemo(() => filterByTerm(events, query), [events, query])

  const timelineFiltered = useMemo(
    () =>
      includePast
        ? termFiltered
        : termFiltered.filter((event) => !isPast(event.startTime)),
    [termFiltered, includePast],
  )

  const counts = useMemo(() => {
    const lookup = { ALL: timelineFiltered.length }
    CATEGORY_VALUES.forEach((category) => {
      lookup[category] = timelineFiltered.filter(
        (event) => event.category === category,
      ).length
    })
    return lookup
  }, [timelineFiltered])

  const visibleEvents = useMemo(() => {
    const scoped =
      activeCategory === 'ALL'
        ? timelineFiltered
        : timelineFiltered.filter((event) => event.category === activeCategory)
    return sortForCalendar(scoped)
  }, [timelineFiltered, activeCategory])

  const handleSearch = (event) => {
    event.preventDefault()
    updateParams({ q: searchDraft.trim() || null })
  }

  const clearSearch = () => {
    setSearchDraft('')
    updateParams({ q: null })
  }

  const resetFilters = () => {
    setSearchDraft('')
    setIncludePast(false)
    setSearchParams({})
  }

  const filtersActive = Boolean(query) || activeCategory !== 'ALL' || includePast
  const categoryLabel =
    activeCategory === 'ALL' ? 'All events' : CATEGORY_META[activeCategory]?.label
  const listingCount = data?.items?.length ?? 0

  return (
    <div className="page-enter">
      <header className="relative overflow-hidden bg-ink text-paper">
        <span
          className="pointer-events-none absolute top-1/2 right-[-0.08em] -translate-y-1/2 font-heading text-[clamp(9rem,24vw,23rem)] leading-[0.64] whitespace-nowrap text-paper/[0.055] italic select-none"
          aria-hidden="true"
        >
          Calendar
        </span>
        <span
          className="pointer-events-none absolute -top-20 -right-20 h-80 w-80 rounded-full bg-paper/10 blur-3xl"
          aria-hidden="true"
        />

        <Container className="relative z-10 pt-[clamp(2.75rem,6vw,5rem)] pb-[clamp(4.75rem,9vw,7.5rem)]">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(250px,0.36fr)] lg:items-end">
            <div>
              <p className="flex flex-wrap items-center gap-3 text-[0.68rem] font-semibold tracking-[0.06em] text-paper/70">
                <span className="font-heading text-[1.35rem] leading-none text-paper/45">
                  02
                </span>
                <span className="h-px w-8 bg-paper/25" aria-hidden="true" />
                The city programme
                <span className="h-1 w-1 rounded-full bg-paper/50" aria-hidden="true" />
                Calendar
              </p>

              <h1
                id="events-title"
                className="mt-5 max-w-[12ch] font-heading text-[clamp(3.4rem,7vw,6.6rem)] leading-[0.88] tracking-[-0.055em] text-paper"
              >
                Find your next <em className="text-paper">room.</em>
              </h1>

              <p className="mt-5 max-w-[58ch] text-body leading-relaxed text-paper-muted">
                A running edit of concerts, conferences, workshops, match days and
                exhibitions. Search the programme, follow a mood, then take your seat.
              </p>
            </div>

            <div className="relative hidden min-h-[275px] lg:block" aria-hidden="true">
              <div className="absolute top-0 right-0 w-[252px] rotate-[2deg] rounded-[1.5rem] border border-paper/25 bg-paper p-5 text-ink shadow-ink">
                <p className="text-[0.58rem] font-extrabold tracking-[0.16em] text-ink/65 uppercase">
                  Season 02 / Box office
                </p>
                <p className="mt-3 font-heading text-[2.15rem] leading-[0.92] tracking-[-0.035em]">
                  The calendar
                </p>
                <div className="mt-5 flex items-end justify-between gap-3 border-t border-ink/15 pt-3.5">
                  <span className="text-[0.58rem] font-bold tracking-[0.1em] text-ink/60 uppercase">
                    Listings
                  </span>
                  <strong className="font-heading text-[1.7rem] leading-none">
                    {isAuthenticated && data ? listingCount : '—'}
                  </strong>
                </div>
                <div className="mt-2 flex items-end justify-between gap-3">
                  <span className="text-[0.58rem] font-bold tracking-[0.1em] text-ink/60 uppercase">
                    Access
                  </span>
                  <strong className="text-[0.68rem] font-extrabold uppercase">
                    {isAuthenticated ? 'Open' : 'Members'}
                  </strong>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 grid h-28 w-28 -rotate-6 place-content-center gap-1 rounded-full border border-paper/30 text-center">
                <span className="text-[0.5rem] font-bold tracking-[0.16em] text-paper/65 uppercase">
                  Curated in
                </span>
                <strong className="font-heading text-[1.5rem] leading-none text-paper italic">
                  one city
                </strong>
              </div>
            </div>
          </div>

          {isAuthenticated ? (
            <div className="mt-10 flex flex-col gap-3 border-t border-paper/15 pt-4 text-[0.7rem] text-paper/65 sm:flex-row sm:items-center sm:justify-between">
              <span className="inline-flex items-center gap-2">
                <Sparkles size={14} strokeWidth={2} aria-hidden="true" />
                {data ? (
                  <>
                    {timelineFiltered.length} of {events.length} loaded events in view
                  </>
                ) : (
                  'Reading the calendar'
                )}
              </span>
              <Link
                to="/events/new"
                className="inline-flex w-fit items-center gap-1.5 font-extrabold text-paper transition-[gap] duration-200 hover:gap-2.5"
              >
                Host an event
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </Container>
      </header>

      {!isAuthenticated ? (
        <main className="relative z-10 pb-[clamp(3.5rem,8vw,6rem)]">
          <Container className="pt-[clamp(2rem,4vw,3rem)]">
            <div className="grid overflow-hidden rounded-[2rem] border border-ink/15 bg-card shadow-raised lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div className="relative min-h-[330px] overflow-hidden bg-ink sm:min-h-[450px]">
                <PosterArt
                  category="EXHIBITION"
                  title="Members Only"
                  tone="ink"
                  className="absolute inset-0"
                />
                <span
                  className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <span className="absolute bottom-6 left-6 z-10 inline-flex items-center gap-1.5 rounded-chip border border-paper/25 bg-paper/10 px-3 py-2 text-[0.58rem] font-extrabold tracking-[0.1em] text-paper uppercase backdrop-blur-sm">
                  <Lock size={12} strokeWidth={2.2} aria-hidden="true" />
                  Members only
                </span>
              </div>

              <div className="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-[clamp(2.75rem,5vw,4.5rem)]">
                <Badge variant="soft">The calendar is private</Badge>
                <h2 className="mt-5 max-w-[14ch] font-heading text-[clamp(2.25rem,4vw,3.65rem)] leading-[0.96] tracking-[-0.045em] text-ink">
                  A good night out begins with a sign-in.
                </h2>
                <p className="mt-5 max-w-[48ch] text-body leading-relaxed text-ink-muted">
                  The EventHub API keeps the event calendar behind an account. Sign in
                  to browse every listing, book your seats and keep the details together
                  in one dashboard.
                </p>
                <div className="mt-7 flex flex-wrap gap-2.5">
                  <Button to="/login" icon={ArrowUpRight}>
                    Sign in
                  </Button>
                  <Button to="/register" variant="secondary">
                    Create an account
                  </Button>
                </div>
                <Link
                  to="/"
                  className="mt-6 inline-flex items-center gap-1.5 text-[0.7rem] font-bold text-ink/65 transition-colors hover:text-ink"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  Back to the front page
                </Link>
              </div>
            </div>
          </Container>
        </main>
      ) : (
        <main className="relative z-10 pb-[clamp(3.5rem,8vw,6rem)]">
          <Container>
            <div className="relative -mt-8 rounded-[1.75rem] border border-ink/15 bg-card p-3.5 shadow-raised sm:p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <SearchForm
                  searchDraft={searchDraft}
                  setSearchDraft={setSearchDraft}
                  handleSearch={handleSearch}
                  clearSearch={clearSearch}
                />
                <PastToggle
                  includePast={includePast}
                  setIncludePast={setIncludePast}
                />
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-ink/10 pt-4 sm:flex-row sm:items-center">
                <CategoryPills
                  active={activeCategory}
                  counts={counts}
                  onChange={(category) =>
                    updateParams({ category: category === 'ALL' ? null : category })
                  }
                  className="min-w-0 sm:flex-1"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  icon={RefreshCw}
                  iconRight={false}
                  onClick={() => refetch()}
                  loading={isFetching}
                  className="shrink-0 self-start sm:self-auto"
                >
                  Refresh
                </Button>
              </div>
            </div>

            <div className="mt-9 sm:mt-11">
              <div
                className="flex flex-col gap-2 border-b border-ink/10 pb-4 sm:flex-row sm:items-end sm:justify-between"
                aria-live="polite"
              >
                <p className="text-small text-ink-muted">
                  <span className="font-heading text-[1.55rem] leading-none tracking-[-0.025em] text-ink italic">
                    {categoryLabel}
                  </span>
                  {query ? (
                    <>
                      {' '}
                      matching <em className="text-ink">“{query}”</em>
                    </>
                  ) : null}
                  <span className="ml-2 inline-flex items-center gap-1.5 border-l border-ink/15 pl-2.5 text-[0.62rem] font-extrabold tracking-[0.08em] text-ink/65 uppercase">
                    {visibleEvents.length}{' '}
                    {visibleEvents.length === 1 ? 'event' : 'events'}
                  </span>
                </p>
                <p className="text-[0.62rem] text-ink/60">
                  {listingCount > 0
                    ? `Latest ${listingCount} listings from the current calendar feed.`
                    : 'No listings in the current calendar feed.'}
                </p>
              </div>

              {filtersActive ? (
                <div className="flex flex-wrap items-center gap-2 border-b border-dashed border-ink/15 py-3.5 text-[0.63rem]">
                  <span className="mr-1 font-bold tracking-[0.08em] text-ink/60 uppercase">
                    Filtered view
                  </span>
                  {activeCategory !== 'ALL' ? (
                    <button
                      type="button"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-chip border border-ink/15 bg-paper/60 px-3 font-semibold text-ink-muted transition-colors hover:border-ink hover:text-ink"
                      onClick={() => updateParams({ category: null })}
                    >
                      {CATEGORY_META[activeCategory]?.label}
                      <X size={12} aria-hidden="true" />
                    </button>
                  ) : null}
                  {query ? (
                    <button
                      type="button"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-chip border border-ink/15 bg-paper/60 px-3 font-semibold text-ink-muted transition-colors hover:border-ink hover:text-ink"
                      onClick={clearSearch}
                    >
                      “{query}”
                      <X size={12} aria-hidden="true" />
                    </button>
                  ) : null}
                  {includePast ? (
                    <button
                      type="button"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-chip border border-ink/15 bg-paper/60 px-3 font-semibold text-ink-muted transition-colors hover:border-ink hover:text-ink"
                      onClick={() => setIncludePast(false)}
                    >
                      Past included
                      <X size={12} aria-hidden="true" />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="ml-auto min-h-9 px-2 text-[0.65rem] font-bold text-ink underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink"
                    onClick={resetFilters}
                  >
                    Reset all
                  </button>
                </div>
              ) : null}

              <div className="mt-6">
                {isLoading ? (
                  <EventGrid loading skeletonCount={6} />
                ) : isError ? (
                  <EmptyState
                    icon={CircleAlert}
                    title="The calendar did not load"
                    description="We could not reach the event service. Make sure the Spring Boot API is running on port 8080, then try again."
                    action={
                      <Button onClick={() => refetch()} loading={isFetching}>
                        Try again
                      </Button>
                    }
                  />
                ) : visibleEvents.length > 0 ? (
                  <EventGrid events={visibleEvents} />
                ) : (
                  <EmptyState
                    icon={CalendarDays}
                    title={
                      filtersActive
                        ? 'Nothing matches that edit'
                        : 'The calendar is quiet'
                    }
                    description={
                      filtersActive
                        ? 'Try a broader search, another category, or include past events to see everything the API returned.'
                        : 'No upcoming events are listed in the latest API page. Check back soon, or include past events to look back.'
                    }
                    action={
                      filtersActive ? (
                        <Button onClick={resetFilters}>Clear all filters</Button>
                      ) : (
                        <Button to="/events/new" icon={ArrowUpRight}>
                          Publish the first one
                        </Button>
                      )
                    }
                  />
                )}
              </div>
            </div>

            <aside className="mt-12 grid overflow-hidden rounded-[2rem] bg-ink text-paper sm:mt-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10">
              <div className="relative p-7 sm:p-10 lg:p-[clamp(2.5rem,4vw,4rem)]">
                <span
                  className="pointer-events-none absolute -right-8 -bottom-12 font-heading text-[clamp(7rem,18vw,15rem)] leading-none text-paper/[0.055] italic select-none"
                  aria-hidden="true"
                >
                  Host
                </span>
                <p className="relative z-10 text-[0.68rem] font-semibold tracking-[0.08em] text-paper/65">
                  Put something on
                </p>
                <h2 className="relative z-10 mt-3 max-w-[15ch] font-heading text-[clamp(2.2rem,4vw,3.65rem)] leading-[0.96] tracking-[-0.04em] text-paper">
                  Your room. Your people. <em className="text-paper">Your night.</em>
                </h2>
                <p className="relative z-10 mt-4 max-w-[52ch] text-small leading-relaxed text-paper-muted">
                  Organizer accounts can publish a gathering, set the capacity and manage
                  the details from one dashboard.
                </p>
              </div>
              <div className="px-7 pb-7 sm:px-10 sm:pb-10 lg:pr-[clamp(2.5rem,4vw,4rem)] lg:pl-0">
                <Button to="/events/new" variant="inverse" icon={ArrowUpRight}>
                  Create an event
                </Button>
              </div>
            </aside>

            <section
              className="mt-[clamp(2.75rem,6vw,4.5rem)] border-t border-ink/12 pt-7"
              aria-labelledby="browse-by-mood"
            >
              <p
                id="browse-by-mood"
                className="text-[0.68rem] font-semibold tracking-[0.08em] text-ink/65"
              >
                Browse by mood
              </p>
              <div className="mt-4 grid overflow-hidden rounded-[1.5rem] border border-ink/12 sm:grid-cols-2 lg:grid-cols-5">
                {CATEGORIES.map((category) => {
                  const Glyph = CATEGORY_ICONS[category.value] ?? Sparkles
                  return (
                    <button
                      key={category.value}
                      type="button"
                      className="group relative flex min-h-[128px] flex-col items-start justify-between gap-6 border-b border-ink/10 bg-card p-5 text-left text-ink transition-colors duration-300 last:border-b-0 hover:bg-ink hover:text-paper sm:border-r sm:last:border-r-0 lg:border-b-0"
                      onClick={() => updateParams({ category: category.value })}
                    >
                      <span className="inline-flex items-center gap-2 text-[0.62rem] font-bold tracking-[0.1em] uppercase opacity-70">
                        <Glyph size={13} strokeWidth={2.1} aria-hidden="true" />
                        {CATEGORY_META[category.value]?.singular}
                      </span>
                      <span className="font-heading text-[1.35rem] leading-none tracking-[-0.025em]">
                        {category.label}
                      </span>
                      <ArrowUpRight
                        size={15}
                        strokeWidth={2.2}
                        aria-hidden="true"
                        className="absolute top-4 right-4 opacity-55 transition-transform duration-300 ease-brand motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                      />
                    </button>
                  )
                })}
              </div>
            </section>
          </Container>
        </main>
      )}
    </div>
  )
}
