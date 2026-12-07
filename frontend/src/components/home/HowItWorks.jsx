import { ArrowUpRight, Compass, Ticket, UserRound } from 'lucide-react'
import { Button } from '../ui/Button'
import { Reveal } from '../ui/Reveal'
import { Container } from '../ui/Container'
import { SectionKicker } from './SectionKicker'

const STEPS = [
  {
    number: '01',
    icon: UserRound,
    title: 'Make it yours',
    copy: 'Create an attendee account to book seats, or open an organizer account if you are the one putting the night together.',
  },
  {
    number: '02',
    icon: Compass,
    title: 'Find the room',
    copy: 'Browse the calendar, follow a category and choose your seats. Every listing keeps the essentials front and centre.',
  },
  {
    number: '03',
    icon: Ticket,
    title: 'Own the night',
    copy: 'Your tickets live in one dashboard. Turn up, switch off and be present. The details are already handled.',
  },
]

export function HowItWorks() {
  return (
    <section
      className="home-how relative overflow-hidden bg-ink py-[var(--space-section)] text-paper"
      id="how-it-works"
    >
      <Container className="relative z-10">
        <Reveal>
          <div className="mb-9 grid gap-6 md:mb-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="max-w-[720px]">
              <SectionKicker index="03" inverse>
                How it works
              </SectionKicker>
              <h2 className="mt-4 max-w-[14ch] font-heading text-[clamp(2.55rem,4.5vw,4.35rem)] leading-[0.96] tracking-[-0.04em] text-paper">
                A better night out, <em>in three moves.</em>
              </h2>
              <p className="mt-4 max-w-[54ch] text-body leading-relaxed text-paper-muted">
                No labyrinth of tabs. No mystery fees hidden in the last step. Just a
                clear path from curious to there.
              </p>
            </div>
            <div className="shrink-0 pb-1">
              <Button to="/register" variant="inverse-outline" icon={ArrowUpRight}>
                Create your account
              </Button>
            </div>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="grid border-t border-paper/20 lg:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon
              return (
                <article
                  key={step.number}
                  className="group relative border-b border-paper/15 py-7 last:border-b-0 lg:border-r lg:border-b-0 lg:px-8 lg:py-10 lg:first:pl-0 lg:last:border-r-0"
                >
                  <div className="flex items-start justify-between gap-5">
                    <span className="font-heading text-[clamp(2.6rem,4vw,4.15rem)] leading-[0.8] text-paper/30">
                      {step.number}
                    </span>
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-paper/25 text-paper transition-[background-color,color,transform] duration-300 ease-brand group-hover:-rotate-6 group-hover:bg-paper group-hover:text-ink">
                      <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-7 max-w-[12ch] font-heading text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.02] tracking-[-0.03em] text-paper">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-[36ch] text-small leading-relaxed text-paper-muted">
                    {step.copy}
                  </p>
                </article>
              )
            })}
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
