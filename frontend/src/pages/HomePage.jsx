import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { Hero } from '../components/home/Hero'
import { EventsPreview } from '../components/home/EventsPreview'
import { CategoryShowcase } from '../components/home/CategoryShowcase'
import { HowItWorks } from '../components/home/HowItWorks'
import { AboutSection } from '../components/home/AboutSection'
import { HomeCta } from '../components/home/HomeCta'
import { Marquee } from '../components/ui/Marquee'

const MARQUEE_ITEMS = [
  'Concerts',
  'Conferences',
  'Workshops',
  'Sports',
  'Exhibitions',
  'Curated in one place',
  'Your next night out',
]

export default function HomePage() {
  useDocumentTitle('Where the city comes alive')

  return (
    <div className="page-enter">
      <Hero />
      <Marquee items={MARQUEE_ITEMS} variant="ink" speed={46} className="home-ticker" />
      <EventsPreview />
      <CategoryShowcase />
      <HowItWorks />
      <AboutSection />
      <HomeCta />
    </div>
  )
}
