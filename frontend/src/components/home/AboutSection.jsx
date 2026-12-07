import { Quote } from 'lucide-react'
import { IMAGE_PATHS } from '../../lib/constants'
import { Reveal } from '../ui/Reveal'
import { Container } from '../ui/Container'
import { PosterArt } from '../events/PosterArt'
import { SmartImage } from '../events/SmartImage'
import { SectionKicker } from './SectionKicker'

const VALUES = [
  {
    number: '01',
    title: 'One calendar, every mood',
    copy: 'A lecture, a headline set, a Sunday exhibition — different rooms, same considered standard.',
  },
  {
    number: '02',
    title: 'Tickets without the theatre',
    copy: 'Pick a quantity, confirm, done. Your seat and your booking reference are kept together.',
  },
  {
    number: '03',
    title: 'Built for both sides of the door',
    copy: 'Attendees get a clean guest experience. Organizers get the keys to publish and manage the room.',
  },
]

export function AboutSection() {
  return (
    <section className="section relative overflow-hidden" id="about">
      <Container className="grid items-center gap-14 lg:grid-cols-12 lg:gap-[clamp(3rem,6vw,6rem)]">
        <Reveal className="lg:col-span-7">
          <SectionKicker index="04">Why EventHub</SectionKicker>
          <h2 className="mt-4 max-w-[13ch] font-heading text-[clamp(2.55rem,4.5vw,4.35rem)] leading-[0.96] tracking-[-0.04em] text-ink">
            Culture deserves a better <em>guest list.</em>
          </h2>
          <p className="mt-5 max-w-[54ch] text-body leading-relaxed text-ink-muted">
            EventHub is a small, deliberate counterpoint to the infinite scroll. Five
            categories, one guest list and a calendar that respects your time as much as
            your curiosity.
          </p>

          <div className="mt-8 border-t border-ink/15">
            {VALUES.map((value) => (
              <div
                key={value.number}
                className="grid grid-cols-[2rem_minmax(0,1fr)] gap-4 border-b border-ink/10 py-4 sm:grid-cols-[2.5rem_minmax(0,1fr)]"
              >
                <span className="pt-0.5 text-[0.62rem] font-bold tracking-[0.1em] text-ink/70">
                  {value.number}
                </span>
                <div>
                  <h3 className="font-body text-[0.9rem] font-bold leading-snug tracking-[-0.01em] text-ink">
                    {value.title}
                  </h3>
                  <p className="mt-1 max-w-[52ch] text-small leading-relaxed text-ink-muted">
                    {value.copy}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={120} className="lg:col-span-5">
          <div className="relative mx-auto w-full max-w-[430px] lg:ml-auto">
            <div className="group relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[1.75rem] border border-ink/20 shadow-raised transition-transform duration-500 ease-brand hover:rotate-0 lg:rotate-[2deg]">
              <SmartImage
                src={IMAGE_PATHS.authAside}
                alt=""
                fallback={
                  <PosterArt
                    category="EXHIBITION"
                    title="The Long Look"
                    tone="ink"
                    className="absolute inset-0"
                  />
                }
                className="absolute inset-0"
                loading="lazy"
              />
              <span className="absolute right-5 bottom-5 left-5 z-10 text-[0.62rem] font-semibold tracking-[0.08em] text-paper">
                The Long Look · Gallery No. 4
              </span>
            </div>

            <blockquote className="relative z-20 mx-4 -mt-12 rounded-[1.35rem] border border-paper/15 bg-ink p-5 text-paper shadow-overlay transition-transform duration-500 ease-brand sm:mx-8 sm:p-6 lg:-mt-16 lg:ml-0 lg:w-[86%] lg:-rotate-2 lg:hover:rotate-0">
              <Quote size={20} strokeWidth={1.8} className="opacity-50" aria-hidden="true" />
              <p className="mt-3 font-heading text-[clamp(1.15rem,1.8vw,1.45rem)] leading-[1.25] tracking-[-0.02em]">
                The best events do not fill a feed. They fill a room.
              </p>
              <footer className="mt-3 text-[0.6rem] font-bold tracking-[0.08em] text-paper-muted uppercase">
                — The EventHub point of view
              </footer>
            </blockquote>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
