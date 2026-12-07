import { Link } from 'react-router-dom'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Logo } from '../ui/Logo'
import { Marquee } from '../ui/Marquee'
import { Container } from '../ui/Container'

const CATEGORY_LABELS = ['Concerts', 'Conferences', 'Workshops', 'Sports', 'Exhibitions']

function backToTop() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
}

export function Footer() {
  const { isAuthenticated } = useAuth()
  const year = new Date().getFullYear()

  const columns = [
    {
      title: 'Explore',
      links: [
        { label: 'Discover events', to: '/events' },
        { label: 'Categories', to: '/#categories' },
        { label: 'How it works', to: '/#how-it-works' },
        { label: 'About EventHub', to: '/#about' },
      ],
    },
    {
      title: 'Your account',
      links: isAuthenticated
        ? [
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'My tickets', to: '/dashboard' },
            { label: 'Host an event', to: '/events/new' },
          ]
        : [
            { label: 'Sign in', to: '/login' },
            { label: 'Create account', to: '/register' },
            { label: 'Discover events', to: '/events' },
          ],
    },
    {
      title: 'For hosts',
      links: [
        { label: 'Create an event', to: '/events/new' },
        { label: 'Manage events', to: '/dashboard?tab=hosting' },
        { label: 'Host guidelines', to: '/#how-it-works' },
      ],
    },
  ]

  return (
    <footer className="site-footer">
      <Marquee
        items={CATEGORY_LABELS}
        variant="paper"
        speed={44}
        className="site-footer__marquee"
      />

      <Container className="site-footer__inner">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Logo inverse />
            <p>
              A considered home for the city&apos;s best gatherings. Find the room,
              take the seat, remember the night.
            </p>
            <Link to="/events" className="site-footer__cta">
              Find your next event
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="site-footer__columns">
            {columns.map((column) => (
              <nav
                key={column.title}
                className="site-footer__column"
                aria-label={column.title}
              >
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map((link) => (
                    <li key={`${column.title}-${link.label}`}>
                      <Link to={link.to}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="site-footer__wordmark" aria-hidden="true">
          EventHub<span>.</span>
        </div>

        <div className="site-footer__bottom">
          <p>© {year} EventHub. Every gathering, in one place.</p>
          <p className="site-footer__built">Designed in two colours. Built with React.</p>
          <button type="button" className="site-footer__top-button" onClick={backToTop}>
            Back to top
            <ArrowUp size={15} aria-hidden="true" />
          </button>
        </div>
      </Container>
    </footer>
  )
}
