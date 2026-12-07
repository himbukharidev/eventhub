import { Check, Sparkles } from 'lucide-react'
import { IMAGE_PATHS } from '../../lib/constants'
import { MEDIA_FLAGS } from '../../lib/media'
import { Badge } from '../ui/Badge'
import { PosterArt } from '../events/PosterArt'
import { SmartImage } from '../events/SmartImage'

const CONFIG = {
  login: {
    badge: 'Your guest list',
    title: (
      <>
        The city is <em>waiting.</em>
      </>
    ),
    copy: 'Sign in and pick up exactly where you left off — tickets, bookings and the next gathering worth clearing an evening for.',
    notes: [
      'Every booking kept in one place',
      'A calendar edited for quality, not quantity',
      'One account for discovering and hosting',
    ],
    caption: 'After hours · Season 04',
  },
  register: {
    badge: 'A place on the list',
    title: (
      <>
        Make room for <em>more.</em>
      </>
    ),
    copy: 'Create an account to discover considered gatherings, reserve your seats and keep the whole year in one clean view.',
    notes: [
      'Free to join, quick to get started',
      'Book up to ten seats per gathering',
      'Host your own events from the same account',
    ],
    caption: 'The Long Look · Gallery No. 4',
  },
}

export function AuthAside({ mode = 'login' }) {
  const config = CONFIG[mode] ?? CONFIG.login
  const category = mode === 'register' ? 'EXHIBITION' : 'CONCERT'
  const title = mode === 'register' ? 'The Long Look' : 'After Hours'

  return (
    <aside className="auth-aside">
      <span className="auth-aside__watermark" aria-hidden="true">
        EVENTHUB
      </span>

      <div className="auth-aside__inner">
        <div className="auth-aside__intro">
          <Badge variant="inverse" icon={Sparkles}>
            {config.badge}
          </Badge>
          <h2 className="auth-aside__title">{config.title}</h2>
          <p className="auth-aside__copy">{config.copy}</p>
        </div>

        <div className="auth-aside__visual">
          <div className="auth-aside__poster">
            <SmartImage
              src={MEDIA_FLAGS.authImage ? IMAGE_PATHS.authAside : null}
              alt=""
              fallback={<PosterArt category={category} title={title} tone="paper" />}
              className="auth-aside__image"
              loading="eager"
            />
            <span className="auth-aside__caption">{config.caption}</span>
          </div>

          <div className="auth-aside__quote">
            <span aria-hidden="true">“</span>
            <p>A good event is a room you remember. A great one is a guest list you are glad to be on.</p>
          </div>
        </div>

        <ul className="auth-aside__notes">
          {config.notes.map((note) => (
            <li key={note}>
              <span aria-hidden="true">
                <Check size={12} strokeWidth={3} />
              </span>
              {note}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
