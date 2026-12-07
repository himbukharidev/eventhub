import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CircleAlert,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useForm } from '../hooks/useForm'
import { ApiError } from '../lib/api'
import { REGISTER_ROLES } from '../lib/constants'
import { getSafeRedirect } from '../lib/redirect'
import { passwordStrength, validateRegister } from '../lib/validators'
import { RoleIcon } from '../lib/icons'
import { cx } from '../lib/cx'
import { AuthAside } from '../components/auth/AuthAside'
import { Button } from '../components/ui/Button'
import {
  CheckboxField,
  PasswordField,
  TextField,
} from '../components/ui/Field'
import { InlineAlert } from '../components/ui/InlineAlert'

const INITIAL_VALUES = {
  userName: '',
  userEmail: '',
  userPassword: '',
  confirmPassword: '',
  role: '',
  remember: true,
}

export default function RegisterPage() {
  useDocumentTitle('Create an account')
  const { isAuthenticated, signUp } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const {
    values,
    setValue,
    handleChange,
    handleBlur,
    showError,
    validateNow,
  } = useForm(INITIAL_VALUES, validateRegister)

  const destination = getSafeRedirect(location.state?.from, '/dashboard')
  const strength = passwordStrength(values.userPassword)

  if (isAuthenticated) {
    return <Navigate to={destination} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')

    if (!validateNow()) return

    setSubmitting(true)
    try {
      const user = await signUp(values, { remember: values.remember })
      toast({
        variant: 'success',
        title: `Welcome to EventHub, ${user.username}`,
        message:
          user.role === 'ORGANIZER'
            ? 'Your organizer account is ready to host.'
            : 'Your calendar is ready.',
      })
      navigate(destination, { replace: true })
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'We could not create your account. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-panel auth-panel--register">
        <div className="auth-panel__inner">
          <header className="auth-panel__head">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Join the guest list
            </p>
            <h1>
              Make it <em>yours.</em>
            </h1>
            <p>
              One account for finding the room, taking the seat and hosting the
              night. It takes less than a minute.
            </p>
          </header>

          {serverError ? (
            <InlineAlert variant="error" title="Account not created">
              {serverError}
            </InlineAlert>
          ) : null}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-form__grid">
              <TextField
                label="Username"
                name="userName"
                icon={UserRound}
                placeholder="Choose a username"
                autoComplete="username"
                value={values.userName}
                onChange={handleChange}
                onBlur={handleBlur}
                error={showError('userName')}
                hint="5–25 characters"
                required
              />

              <TextField
                label="Email"
                name="userEmail"
                type="email"
                icon={Mail}
                placeholder="you@example.com"
                autoComplete="email"
                value={values.userEmail}
                onChange={handleChange}
                onBlur={handleBlur}
                error={showError('userEmail')}
                required
              />
            </div>

            <div className="auth-form__grid">
              <div>
                <PasswordField
                  label="Password"
                  name="userPassword"
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  value={values.userPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={showError('userPassword')}
                  required
                />
                {values.userPassword ? (
                  <div className="password-meter" aria-live="polite">
                    <div className="password-meter__bars" aria-hidden="true">
                      {[1, 2, 3, 4].map((level) => (
                        <span
                          key={level}
                          className={cx(
                            'password-meter__bar',
                            strength.score >= level && 'is-active',
                          )}
                        />
                      ))}
                    </div>
                    <span>{strength.label}</span>
                  </div>
                ) : null}
              </div>

              <PasswordField
                label="Confirm password"
                name="confirmPassword"
                placeholder="Repeat your password"
                autoComplete="new-password"
                value={values.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                error={showError('confirmPassword')}
                required
              />
            </div>

            <fieldset className="role-field">
              <legend className="field__label">I am joining as</legend>
              <div className="role-picker">
                {REGISTER_ROLES.map((role) => {
                  const selected = values.role === role.value

                  return (
                    <button
                      key={role.value}
                      type="button"
                      className={cx('role-option', selected && 'is-selected')}
                      aria-pressed={selected}
                      onClick={() => setValue('role', role.value)}
                    >
                      <span className="role-option__icon" aria-hidden="true">
                        <RoleIcon role={role.value} size={20} strokeWidth={1.8} />
                      </span>
                      <span className="role-option__body">
                        <strong>{role.title}</strong>
                        <span>{role.description}</span>
                      </span>
                      <span className="role-option__check" aria-hidden="true">
                        <ShieldCheck size={16} />
                      </span>
                    </button>
                  )
                })}
              </div>
              {showError('role') ? (
                <p className="field__error" role="alert">
                  <CircleAlert size={13} aria-hidden="true" />
                  <span>{showError('role')}</span>
                </p>
              ) : null}
            </fieldset>

            <div className="auth-form__row">
              <CheckboxField
                name="remember"
                label="Keep me signed in"
                checked={values.remember}
                onChange={handleChange}
              />
              <span className="auth-form__aside-note">
                <Sparkles size={13} aria-hidden="true" />
                Free to join
              </span>
            </div>

            <Button
              type="submit"
              size="lg"
              full
              icon={ArrowRight}
              loading={submitting}
            >
              Create your account
            </Button>
          </form>

          <p className="auth-switch">
            Already on the list?
            <Link to="/login" state={location.state}>
              Sign in
            </Link>
          </p>

          <p className="auth-panel__terms">
            By creating an account you agree to keep the room kind and the calendar
            honest.
          </p>
        </div>
      </div>

      <AuthAside mode="register" />
    </div>
  )
}
