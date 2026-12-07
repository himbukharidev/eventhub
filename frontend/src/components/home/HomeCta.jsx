import { ArrowUpRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../ui/Button'
import { Reveal } from '../ui/Reveal'
import { Container } from '../ui/Container'

export function HomeCta() {
  const { isAuthenticated } = useAuth()

  return (
    <section className="pb-[clamp(4.5rem,9vw,7rem)] pt-[clamp(1rem,3vw,2rem)]">
      <Container>
        <Reveal>
          <div className="home-closing relative isolate overflow-hidden rounded-[2rem] bg-ink px-6 py-[clamp(3.5rem,8vw,6.25rem)] text-center text-paper sm:rounded-[2.5rem] sm:px-10">
            <span className="home-closing__watermark" aria-hidden="true">
              RSVP
            </span>

            <p className="relative z-10 inline-flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.06em] text-paper/70">
              Your seat is waiting
              <span className="h-1 w-1 rounded-full bg-paper/60" aria-hidden="true" />
            </p>
            <h2 className="relative z-10 mx-auto mt-4 max-w-[13ch] font-heading text-[clamp(3rem,6vw,5.5rem)] leading-[0.94] tracking-[-0.05em] text-paper">
              Make a <em>night</em> of it.
            </h2>
            <p className="relative z-10 mx-auto mt-4 max-w-[44ch] text-body leading-relaxed text-paper-muted">
              Your next favourite memory is probably already on the calendar. Go find
              it.
            </p>
            <div className="relative z-10 mt-7 flex flex-wrap justify-center gap-2.5">
              {isAuthenticated ? (
                <Button to="/events" variant="inverse" icon={ArrowUpRight}>
                  Find your next event
                </Button>
              ) : (
                <>
                  <Button to="/register" variant="inverse" icon={ArrowUpRight}>
                    Create an account
                  </Button>
                  <Button to="/login" variant="inverse-outline">
                    Sign in
                  </Button>
                </>
              )}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
