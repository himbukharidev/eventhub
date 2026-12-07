import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const ICONS = {
  success: CircleCheck,
  error: CircleAlert,
  info: Info,
}

function ToastCard({ item, onDismiss }) {
  const Icon = ICONS[item.variant] ?? Info
  const [paused, setPaused] = useState(false)
  const remaining = useRef(item.duration ?? 0)
  const startedAt = useRef(0)
  const isError = item.variant === 'error'

  useEffect(() => {
    if (!item.duration || paused) return undefined

    startedAt.current = Date.now()
    const timer = window.setTimeout(() => onDismiss(item.id), remaining.current)

    return () => {
      window.clearTimeout(timer)
      remaining.current = Math.max(
        0,
        remaining.current - (Date.now() - startedAt.current),
      )
    }
  }, [item.id, item.duration, paused, onDismiss])

  return (
    <div
      className={[
        'toast pointer-events-auto flex items-start gap-3 rounded-card border p-4 shadow-raised',
        `toast--${item.variant}`,
        isError
          ? 'border-ink bg-ink text-paper'
          : 'border-line bg-paper text-ink',
        'motion-safe:animate-[toast-in_320ms_var(--ease-out)_both]',
      ].join(' ')}
      role={isError ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <span className="toast__icon mt-0.5 shrink-0" aria-hidden="true">
        <Icon size={18} strokeWidth={2} />
      </span>
      <div className="toast__body min-w-0 flex-1">
        {item.title ? (
          <p className="toast__title text-small font-extrabold leading-tight">
            {item.title}
          </p>
        ) : null}
        {item.message ? (
          <p
            className={[
              'toast__message mt-0.5 text-caption leading-relaxed',
              isError ? 'text-paper/75' : 'text-ink-muted',
            ].join(' ')}
          >
            {item.message}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        className="toast__close -mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-current opacity-70 transition-opacity duration-200 hover:opacity-100"
        onClick={() => onDismiss(item.id)}
        aria-label="Dismiss notification"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const counter = useRef(0)

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const toast = useCallback(
    ({ title, message, variant = 'info', duration = 5200 } = {}) => {
      counter.current += 1
      const id = counter.current
      setToasts((current) => [
        ...current.slice(-3),
        { id, title, message, variant, duration },
      ])
      return id
    },
    [],
  )

  const value = useMemo(() => ({ toast, dismissToast }), [toast, dismissToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="toast-viewport pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[160] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2.5 sm:right-6"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} onDismiss={dismissToast} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside ToastProvider')
  return context
}
