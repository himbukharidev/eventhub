import { useId, useState } from 'react'
import { Check, ChevronDown, CircleAlert, Eye, EyeOff } from 'lucide-react'
import { cx } from '../../lib/cx'

function FieldShell({
  id,
  label,
  error,
  hint,
  required,
  className,
  children,
  footer,
  hintId,
  errorId,
}) {
  return (
    <div className={cx('field grid gap-1.5', error && 'field--error', className)}>
      <div className="field__top flex items-baseline justify-between gap-4">
        <label
          className="field__label text-[0.72rem] font-extrabold uppercase leading-tight tracking-label text-ink"
          htmlFor={id}
        >
          {label}
          {required ? (
            <span className="field__required ml-0.5 text-ink" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        {hint ? (
          <span className="field__hint text-right text-caption leading-snug text-ink-subtle" id={hintId}>
            {hint}
          </span>
        ) : null}
      </div>
      {children}
      {footer}
      {error ? (
        <p
          className="field__error flex items-start gap-1.5 text-small font-bold leading-snug text-ink"
          id={errorId}
          role="alert"
        >
          <CircleAlert className="mt-0.5 shrink-0" size={13} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}

function useFieldIds(id, hint, error) {
  const generatedId = useId()
  const fieldId = id ?? `field-${generatedId}`
  const hintId = hint ? `${fieldId}-hint` : undefined
  const errorId = error ? `${fieldId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return { fieldId, hintId, errorId, describedBy }
}

export function TextField({
  label,
  name,
  error,
  hint,
  icon: Icon,
  trailing,
  className,
  required,
  id,
  ...inputProps
}) {
  const { fieldId, hintId, errorId, describedBy } = useFieldIds(id, hint, error)
  const hasTrailing = Boolean(trailing)

  return (
    <FieldShell
      id={fieldId}
      label={label}
      error={error}
      hint={hint}
      required={required}
      className={className}
      hintId={hintId}
      errorId={errorId}
    >
      <div
        className={cx(
          'field__control relative flex items-center rounded-control border border-line bg-surface-2 transition-[border-color,background-color,box-shadow] duration-200 ease-brand hover:border-line-strong focus-within:border-ink focus-within:bg-paper focus-within:ring-2 focus-within:ring-ink/12 has-[:disabled]:bg-ink/5 has-[:disabled]:opacity-70',
          error && 'border-ink bg-ink/6',
          Icon && 'field__control--icon',
          hasTrailing && 'field__control--trailing',
        )}
      >
        {Icon ? (
          <Icon
            className="field__icon pointer-events-none absolute left-4 text-ink/45"
            size={17}
            aria-hidden="true"
          />
        ) : null}
        <input
          id={fieldId}
          name={name}
          required={required}
          className={cx(
            'field__input min-h-[50px] w-full rounded-control border-0 bg-transparent px-4 py-3 text-body text-ink outline-none placeholder:text-ink/70',
            Icon && 'pl-11',
            hasTrailing && 'pr-12',
          )}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...inputProps}
        />
        {trailing}
      </div>
    </FieldShell>
  )
}

export function PasswordField({ label, name, error, hint, ...props }) {
  const [visible, setVisible] = useState(false)
  const generatedId = useId()
  const controlId = props.id ?? `field-${generatedId}`

  return (
    <TextField
      label={label}
      name={name}
      error={error}
      hint={hint}
      id={controlId}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          className="field__action absolute right-1.5 inline-flex h-9 w-9 items-center justify-center rounded-chip text-ink/70 transition-colors duration-200 hover:bg-ink/10 hover:text-ink"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          aria-controls={controlId}
        >
          {visible ? (
            <EyeOff size={17} aria-hidden="true" />
          ) : (
            <Eye size={17} aria-hidden="true" />
          )}
        </button>
      }
      {...props}
    />
  )
}

export function TextAreaField({
  label,
  name,
  error,
  hint,
  className,
  required,
  id,
  showCount = false,
  maxLength,
  value,
  ...textareaProps
}) {
  const { fieldId, hintId, errorId, describedBy } = useFieldIds(id, hint, error)
  const currentLength = String(value ?? '').length

  return (
    <FieldShell
      id={fieldId}
      label={label}
      error={error}
      hint={hint}
      required={required}
      className={className}
      hintId={hintId}
      errorId={errorId}
      footer={
        showCount ? (
          <div className="field__meta flex items-center justify-between text-caption">
            <span aria-hidden="true" />
            <span
              className={cx(
                'field__counter tabular-nums tracking-wide',
                maxLength && currentLength > maxLength
                  ? 'is-over font-extrabold text-ink'
                  : 'text-ink-subtle',
              )}
            >
              {currentLength}
              {maxLength ? ` / ${maxLength}` : ''}
            </span>
          </div>
        ) : null
      }
    >
      <div
        className={cx(
          'field__control field__control--textarea relative flex items-stretch rounded-control border border-line bg-surface-2 transition-[border-color,background-color,box-shadow] duration-200 ease-brand hover:border-line-strong focus-within:border-ink focus-within:bg-paper focus-within:ring-2 focus-within:ring-ink/12 has-[:disabled]:bg-ink/5 has-[:disabled]:opacity-70',
          error && 'border-ink bg-ink/6',
        )}
      >
        <textarea
          id={fieldId}
          name={name}
          value={value}
          maxLength={maxLength}
          required={required}
          className="field__textarea min-h-[118px] w-full resize-y rounded-control border-0 bg-transparent px-4 py-3.5 text-body leading-relaxed text-ink outline-none placeholder:text-ink/70"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...textareaProps}
        />
      </div>
    </FieldShell>
  )
}

export function SelectField({
  label,
  name,
  error,
  hint,
  className,
  required,
  id,
  children,
  ...selectProps
}) {
  const { fieldId, hintId, errorId, describedBy } = useFieldIds(id, hint, error)

  return (
    <FieldShell
      id={fieldId}
      label={label}
      error={error}
      hint={hint}
      required={required}
      className={className}
      hintId={hintId}
      errorId={errorId}
    >
      <div
        className={cx(
          'field__control field__control--select relative flex items-center rounded-control border border-line bg-surface-2 transition-[border-color,background-color,box-shadow] duration-200 ease-brand hover:border-line-strong focus-within:border-ink focus-within:bg-paper focus-within:ring-2 focus-within:ring-ink/12 has-[:disabled]:bg-ink/5 has-[:disabled]:opacity-70',
          error && 'border-ink bg-ink/6',
        )}
      >
        <select
          id={fieldId}
          name={name}
          required={required}
          className="field__input field__select min-h-[50px] w-full cursor-pointer appearance-none rounded-control border-0 bg-transparent px-4 py-3 pr-11 text-body text-ink outline-none"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...selectProps}
        >
          {children}
        </select>
        <ChevronDown
          className="field__chevron pointer-events-none absolute right-4 text-ink/60"
          size={16}
          aria-hidden="true"
        />
      </div>
    </FieldShell>
  )
}

export function CheckboxField({ label, name, className, ...props }) {
  return (
    <label
      className={cx(
        'check flex cursor-pointer items-start gap-2.5 text-small leading-relaxed text-ink',
        className,
      )}
    >
      <input type="checkbox" name={name} className="check__input peer sr-only" {...props} />
      <span
        className="check__box mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border border-line-strong bg-paper text-transparent transition-colors duration-200 ease-brand peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
        aria-hidden="true"
      >
        <Check size={12} strokeWidth={3} />
      </span>
      <span className="check__label">{label}</span>
    </label>
  )
}
