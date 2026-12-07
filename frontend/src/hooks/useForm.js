import { useCallback, useMemo, useState } from 'react'

export function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const errors = useMemo(() => (validate ? validate(values) : {}), [values, validate])

  const setValue = useCallback((name, value, { touch = true } = {}) => {
    setValues((current) => ({ ...current, [name]: value }))
    if (touch) setTouched((current) => ({ ...current, [name]: true }))
  }, [])

  const handleChange = useCallback((event) => {
    const { name, type, value, checked } = event.target
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }, [])

  const handleBlur = useCallback((event) => {
    const { name } = event.target
    setTouched((current) => ({ ...current, [name]: true }))
  }, [])

  const showError = useCallback(
    (name) => (submitted || touched[name] ? errors[name] : undefined),
    [errors, submitted, touched],
  )

  const validateNow = useCallback(() => {
    const nextErrors = validate ? validate(values) : {}
    setSubmitted(true)
    setTouched(
      Object.keys(nextErrors).reduce((accumulator, key) => {
        accumulator[key] = true
        return accumulator
      }, {}),
    )
    return Object.keys(nextErrors).length === 0
  }, [validate, values])

  const reset = useCallback((nextValues) => {
    setValues(nextValues)
    setTouched({})
    setSubmitted(false)
  }, [])

  const isValid = Object.keys(errors).length === 0

  return {
    values,
    errors,
    touched,
    submitted,
    isValid,
    setValue,
    setValues,
    handleChange,
    handleBlur,
    showError,
    validateNow,
    reset,
  }
}
