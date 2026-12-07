import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import { useOnClickOutside } from '../../hooks/useOnClickOutside'
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll'
import { useScrolled } from '../../hooks/useScrolled'
import { NAV_LINKS } from '../../lib/constants'
import { getInitials } from '../../lib/format'
import { Logo } from '../ui/Logo'
import { Button } from '../ui/Button'
import { Container } from '../ui/Container'
import { cx } from '../../lib/cx'

function roleLabel(role) {
  if (role === 'ORGANIZER') return 'Organizer'
  if (role === 'ADMIN') return 'Admin'
  return 'Attendee'
}

export function Header() {
  const { isAuthenticated, user, isOrganizer, signOut } = useAuth()
  const { toast } = useToast()
  const location = useLocation()
  const navigate = useNavigate()
  const scrolled = useScrolled(12)

  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef(null)
  const accountTriggerRef = useRef(null)
  const accountMenuRef = useRef(null)
  const mobileMenuRef = useRef(null)
  const closeMenuRef = useRef(null)

  useLockBodyScroll(menuOpen)
  useOnClickOutside(accountRef, () => setAccountOpen(false), accountOpen)
  useFocusTrap(menuOpen, {
    containerRef: mobileMenuRef,
    initialFocusRef: closeMenuRef,
    onEscape: () => setMenuOpen(false),
  })

  useEffect(() => {
    if (!accountOpen) return undefined

    const focusTimer = window.setTimeout(() => {
      accountMenuRef.current?.querySelector('[role="menuitem"]')?.focus()
    }, 20)

    return () => window.clearTimeout(focusTimer)
  }, [accountOpen])

  const handleAccountMenuKeyDown = (event) => {
    if (!accountMenuRef.current) return

    if (event.key === 'Tab') {
      window.setTimeout(() => setAccountOpen(false), 0)
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      setAccountOpen(false)
      accountTriggerRef.current?.focus()
      return
    }

    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return

    const items = Array.from(
      accountMenuRef.current.querySelectorAll('[role="menuitem"]:not([disabled])'),
    )
    if (items.length === 0) return

    event.preventDefault()
    const currentIndex = items.indexOf(document.activeElement)

    if (event.key === 'Home') {
      items[0].focus()
    } else if (event.key === 'End') {
      items[items.length - 1].focus()
    } else if (event.key === 'ArrowDown') {
      items[(currentIndex + 1) % items.length].focus()
    } else if (currentIndex < 0) {
      items[items.length - 1].focus()
    } else {
      items[(currentIndex - 1 + items.length) % items.length].focus()
    }
  }

  const handleSignOut = () => {
    signOut()
    setAccountOpen(false)
    setMenuOpen(false)
    toast({ variant: 'success', title: 'Signed out', message: 'See you at the next one.' })
    navigate('/')
  }

  const initials = getInitials(user?.username)
  const eventsActive = location.pathname.startsWith('/events')

  return (
    <>
      <header className={cx('site-header', scrolled && 'is-scrolled', menuOpen && 'is-open')}>
      <Container className="site-header__bar">
        <Link to="/" className="site-header__brand" aria-label="EventHub home">
          <Logo />
        </Link>

        <nav className="site-nav" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={cx(
                'site-nav__link',
                link.to === '/events' && eventsActive && 'is-active',
              )}
              aria-current={link.to === '/events' && eventsActive ? 'page' : undefined}
              onClick={() => {
                setMenuOpen(false)
                setAccountOpen(false)
              }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="site-header__actions">
          {isAuthenticated ? (
            <>
              {isOrganizer ? (
                <span className="site-header__host">
                  <Button
                    to="/events/new"
                    variant="secondary"
                    size="sm"
                    icon={Plus}
                    iconRight={false}
                  >
                    Host an event
                  </Button>
                </span>
              ) : null}

              <div
                className="account"
                ref={accountRef}
                onBlur={(event) => {
                  const nextTarget = event.relatedTarget
                  if (nextTarget && !event.currentTarget.contains(nextTarget)) {
                    setAccountOpen(false)
                  }
                }}
              >
                <button
                  ref={accountTriggerRef}
                  type="button"
                  className="account__trigger"
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  aria-controls="account-menu"
                  onKeyDown={(event) => {
                    if (event.key !== 'ArrowDown') return
                    event.preventDefault()
                    if (!accountOpen) {
                      setAccountOpen(true)
                    } else {
                      accountMenuRef.current?.querySelector('[role="menuitem"]')?.focus()
                    }
                  }}
                  onClick={() => setAccountOpen((current) => !current)}
                >
                  <span className="avatar avatar--sm">{initials}</span>
                  <span className="account__identity">
                    <span className="account__name">{user?.username}</span>
                    <span className="account__role">{roleLabel(user?.role)}</span>
                  </span>
                  <ChevronDown
                    size={15}
                    className={cx('account__chevron', accountOpen && 'is-open')}
                    aria-hidden="true"
                  />
                </button>

                {accountOpen ? (
                  <div
                    ref={accountMenuRef}
                    id="account-menu"
                    className="account__menu"
                    role="menu"
                    aria-label="Account"
                    onKeyDown={handleAccountMenuKeyDown}
                  >
                    <div className="account__menu-head">
                      <span className="avatar">{initials}</span>
                      <div>
                        <p className="account__menu-name">{user?.username}</p>
                        <p className="account__menu-role">{roleLabel(user?.role)}</p>
                      </div>
                    </div>
                    <div className="account__menu-links">
                      <Link
                        to="/dashboard"
                        role="menuitem"
                        className="account__item"
                        onClick={() => setAccountOpen(false)}
                      >
                        <LayoutDashboard size={16} aria-hidden="true" />
                        Dashboard
                      </Link>
                      <Link
                        to="/dashboard"
                        role="menuitem"
                        className="account__item"
                        onClick={() => setAccountOpen(false)}
                      >
                        <Ticket size={16} aria-hidden="true" />
                        My tickets
                      </Link>
                      {isOrganizer ? (
                        <Link
                          to="/events/new"
                          role="menuitem"
                          className="account__item"
                          onClick={() => setAccountOpen(false)}
                        >
                          <Sparkles size={16} aria-hidden="true" />
                          Create event
                        </Link>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      className="account__item account__item--signout"
                      onClick={handleSignOut}
                    >
                      <LogOut size={16} aria-hidden="true" />
                      Sign out
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <div className="site-header__guest">
              <Link to="/login" className="site-header__signin">
                Sign in
              </Link>
              <Button to="/register" size="sm" icon={ArrowUpRight}>
                Get started
              </Button>
            </div>
          )}

          <button
            type="button"
            className="nav-toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((current) => !current)}
          >
            {menuOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>
      </header>

      {menuOpen ? (
        <div
          ref={mobileMenuRef}
          id="mobile-menu"
          className="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          tabIndex={-1}
        >
          <Container className="mobile-menu__inner">
            <div className="mobile-menu__top">
              <Link to="/" onClick={() => setMenuOpen(false)} aria-label="EventHub home">
                <Logo />
              </Link>
              <button
                ref={closeMenuRef}
                type="button"
                className="icon-button inline-flex h-10 w-10 items-center justify-center rounded-chip border border-transparent text-ink transition-colors duration-200 hover:bg-ink/10"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <nav className="mobile-menu__nav" aria-label="Mobile navigation">
              {NAV_LINKS.map((link, index) => (
                <Link
                  key={link.label}
                  to={link.to}
                  aria-current={
                    link.to === '/events' && eventsActive ? 'page' : undefined
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  <span className="mobile-menu__index">0{index + 1}</span>
                  <span>{link.label}</span>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </Link>
              ))}
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  aria-current={
                    location.pathname.startsWith('/dashboard') ? 'page' : undefined
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  <span className="mobile-menu__index">05</span>
                  <span>My dashboard</span>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </Link>
              ) : null}
            </nav>

            <div className="mobile-menu__footer">
              {isAuthenticated ? (
                <>
                  <div className="mobile-menu__account">
                    <span className="avatar">{initials}</span>
                    <div>
                      <p className="account__menu-name">{user?.username}</p>
                      <p className="account__menu-role">{roleLabel(user?.role)}</p>
                    </div>
                  </div>
                  <div className="mobile-menu__buttons">
                    <Button to="/dashboard" full onClick={() => setMenuOpen(false)}>
                      Open dashboard
                    </Button>
                    <Button variant="secondary" full onClick={handleSignOut}>
                      Sign out
                    </Button>
                  </div>
                </>
              ) : (
                <div className="mobile-menu__buttons">
                  <Button to="/login" full onClick={() => setMenuOpen(false)}>
                    Sign in
                  </Button>
                  <Button
                    to="/register"
                    variant="secondary"
                    full
                    onClick={() => setMenuOpen(false)}
                  >
                    Create an account
                  </Button>
                </div>
              )}
            </div>
          </Container>
        </div>
      ) : null}
    </>
  )
}
