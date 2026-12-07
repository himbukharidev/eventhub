import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useEvents } from '../../hooks/useEvents'
import { CATEGORIES, IMAGE_PATHS } from '../../lib/constants'
import { CATEGORY_ICONS } from '../../lib/icons'
import { cx } from '../../lib/cx'
import { Reveal } from '../ui/Reveal'
import { Container } from '../ui/Container'
import { SmartImage } from '../events/SmartImage'
import { SectionKicker } from './SectionKicker'

export function CategoryShowcase() {
  const { isAuthenticated } = useAuth()
  const { data } = useEvents({ enabled: isAuthenticated })

  const counts = (data?.items ?? []).reduce((lookup, event) => {
    lookup[event.category] = (lookup[event.category] ?? 0) + 1
    return lookup
  }, {})

  return (
    <section
      className="section border-b border-ink/10 bg-surface-1"
      id="categories"
    >
      <Container>
        <Reveal>
          <div className="mb-9 max-w-[740px] md:mb-12">
            <SectionKicker index="02">By category</SectionKicker>
            <h2 className="mt-4 max-w-[15ch] font-heading text-[clamp(2.55rem,4.5vw,4.35rem)] leading-[0.96] tracking-[-0.04em] text-ink">
              Five ways to spend <em>a good evening.</em>
            </h2>
            <p className="mt-4 max-w-[54ch] text-body leading-relaxed text-ink-muted">
              Every category is curated with the same brief: fewer, better, worth your
              time.
            </p>
          </div>
        </Reveal>

        <Reveal delay={70}>
          <div className="grid gap-px overflow-hidden rounded-[1.75rem] border border-ink/15 bg-ink/15 md:grid-cols-2 lg:grid-cols-5">
            {CATEGORIES.map((category, index) => {
              const Icon = CATEGORY_ICONS[category.value]
              const count = counts[category.value]

              return (
                <Link
                  key={category.value}
                  to={`/events?category=${category.value}`}
                  className={cx(
                    'group relative flex min-h-[235px] flex-col overflow-hidden bg-ink p-5 text-paper sm:min-h-[270px] sm:p-6 lg:min-h-[365px]',
                    index === 4 && 'md:col-span-2 lg:col-span-1',
                  )}
                >
                  <SmartImage
                    src={IMAGE_PATHS.category(category.value)}
                    alt=""
                    fallback={<span className="block h-full w-full bg-ink" />}
                    className="absolute inset-0 z-0"
                    imgClassName="transition-transform duration-[1200ms] ease-brand group-hover:scale-[1.06]"
                  />
                  <span
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[65%] bg-gradient-to-t from-ink/90 via-ink/30 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="rounded-full bg-ink/35 px-2 py-1 text-[0.62rem] font-bold tracking-[0.1em] text-paper/80 backdrop-blur-[2px]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="grid h-10 w-10 place-items-center rounded-full border border-paper/30 bg-ink/30 text-paper/90 backdrop-blur-[2px] transition-[border-color,background-color,color,transform] duration-300 ease-brand group-hover:rotate-[-8deg] group-hover:border-paper/40 group-hover:bg-paper group-hover:text-ink">
                      {Icon ? (
                        <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                      ) : null}
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3 -bottom-8 z-[1] font-heading text-[8.5rem] leading-none text-paper/10 italic transition-transform duration-500 ease-brand group-hover:scale-105"
                  >
                    {category.label[0]}
                  </span>

                  <div className="relative z-10 mt-auto pt-12">
                    <h3 className="font-heading text-[clamp(1.65rem,2.4vw,2.3rem)] leading-none tracking-[-0.03em]">
                      {category.label}
                    </h3>
                    <p className="mt-3 max-w-[25ch] text-[0.8rem] leading-relaxed text-paper/75">
                      {category.blurb}
                    </p>
                    {isAuthenticated && Number.isFinite(count) ? (
                      <p className="mt-3 text-[0.6rem] font-bold tracking-[0.08em] uppercase text-paper/65">
                        {count} {count === 1 ? 'event' : 'events'} on the calendar
                      </p>
                    ) : null}
                    <span className="mt-5 inline-flex items-center gap-1.5 text-[0.68rem] font-extrabold">
                      Explore
                      <ArrowUpRight
                        size={14}
                        strokeWidth={2.3}
                        aria-hidden="true"
                        className="transition-transform duration-300 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
