import { Suspense } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '../ui/Logo'
import { Container } from '../ui/Container'
import { PageLoader } from '../ui/PageLoader'
import { ScrollToTop } from '../routing/ScrollToTop'

export function AuthLayout() {
  return (
    <div className="auth-shell">
      <Container as="header" width="wide" className="auth-shell__header">
        <Link to="/" aria-label="EventHub home">
          <Logo />
        </Link>
        <Link to="/" className="auth-shell__back">
          <ArrowLeft size={15} aria-hidden="true" />
          Back to EventHub
        </Link>
      </Container>
      <main id="main" className="auth-shell__main" tabIndex={-1}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <ScrollToTop />
    </div>
  )
}
