const DATE_TIME_FORMATTER = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const DATE_FORMATTER = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
})

const TIME_FORMATTER = new Intl.DateTimeFormat(undefined, {
  timeStyle: 'short',
})

export function formatDateTime(value) {
  const date = toDate(value)
  return date ? DATE_TIME_FORMATTER.format(date) : ''
}

export function formatDate(value) {
  const date = toDate(value)
  return date ? DATE_FORMATTER.format(date) : ''
}

export function formatTime(value) {
  const date = toDate(value)
  return date ? TIME_FORMATTER.format(date) : ''
}

export function toDateTimeInputValue(value) {
  const date = toDate(value)
  if (!date) return ''
  const pad = (part) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function toDate(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}
