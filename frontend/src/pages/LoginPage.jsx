import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Ticket,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useForm } from '../hooks/useForm'
import { ApiError } from '../lib/api'
import { getSafeRedirect } from '../lib/redirect'
import { validateLogin } from '../lib/validators'
import { AuthAside } from '../components/auth/AuthAside'
import { Button } from '../components/ui/Button'
import { CheckboxField, PasswordField, TextField } from '../components/ui/Field'
import { InlineAlert } from '../components/ui/InlineAlert'

const INITIAL_VALUES = {
  userName: '',
  userPassword: '',
  remember: true,
}

export default function LoginPage() {
  useDocumentTitle('Sign in')
  const { isAuthenticated, signIn } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const {
    values,
    handleChange,
    handleBlur,
    showError,
    validateNow,
  } = useForm(INITIAL_VALUES, validateLogin)

  const destination = getSafeRedirect(location.state?.from, '/dashboard')

  if (isAuthenticated) {
    return <Navigate to={destination} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')

    if (!validateNow()) return

    setSubmitting(true)
    try {
      const user = await signIn(
        {
          userName: values.userName,
          userPassword: values.userPassword,
        },
        { remember: values.remember },
      )
      toast({
        variant: 'success',
        title: `Welcome back, ${user.username}`,
        message: 'Your calendar is ready.',
      })
      navigate(destination, { replace: true })
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'We could not sign you in. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-panel">
        <div className="auth-panel__inner">
          <header className="auth-panel__head">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Welcome back
            </p>
            <h1>
              Good to see you <em>again.</em>
            </h1>
            <p>
              Your seat, your account, your next great night — all waiting exactly
              where you left them.
            </p>
          </header>

          {serverError ? (
            <InlineAlert variant="error" title="Sign-in unsuccessful">
              {serverError}
            </InlineAlert>
          ) : null}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <TextField
              label="Username"
              name="userName"
              icon={UserRound}
              placeholder="Your username"
              autoComplete="username"
              value={values.userName}
              onChange={handleChange}
              onBlur={handleBlur}
              error={showError('userName')}
              hint="5–25 characters"
              required
            />

            <PasswordField
              label="Password"
              name="userPassword"
              placeholder="Your password"
              autoComplete="current-password"
              value={values.userPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              error={showError('userPassword')}
              required
            />

            <div className="auth-form__row">
              <CheckboxField
                name="remember"
                label="Keep me signed in"
                checked={values.remember}
                onChange={handleChange}
              />
              <span className="auth-form__aside-note">
                <ShieldCheck size={13} aria-hidden="true" />
                Secure session
              </span>
            </div>

            <Button
              type="submit"
              size="lg"
              full
              icon={ArrowRight}
              loading={submitting}
            >
              Sign in
            </Button>
          </form>

          <p className="auth-switch">
            New to EventHub?
            <Link to="/register" state={location.state}>
              Create an account
            </Link>
          </p>

          <div className="auth-panel__assurance">
            <span>
              <Ticket size={15} aria-hidden="true" />
              Tickets in one place
            </span>
            <span>
              <LockKeyhole size={15} aria-hidden="true" />
              Private calendar
            </span>
            <span>
              <MapPin size={15} aria-hidden="true" />
              Real rooms, real nights
            </span>
          </div>
        </div>
      </div>

      <AuthAside mode="login" />
    </div>
  )
}
