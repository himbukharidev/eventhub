import { Component } from 'react'
import { RotateCcw } from 'lucide-react'
import { LogoMark } from '../ui/Logo'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('EventHub UI error:', error, info)
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-screen">
          <div className="error-screen__mark">
            <LogoMark />
          </div>
          <p className="eyebrow">Unexpected detour</p>
          <h1>Something slipped off the guest list.</h1>
          <p className="error-screen__copy">
            The interface hit an unexpected error. Your account and tickets are safe.
            Reload the page to pick up where you left off.
          </p>
          <button
            type="button"
            className="btn btn--primary btn--md"
            onClick={() => window.location.reload()}
          >
            <RotateCcw size={17} aria-hidden="true" />
            <span>Reload EventHub</span>
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
