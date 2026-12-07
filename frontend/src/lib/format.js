import { CURRENCY_CODE, CURRENCY_LOCALE } from './constants'

const priceFormatter = new Intl.NumberFormat(CURRENCY_LOCALE, {
  style: 'currency',
  currency: CURRENCY_CODE,
  maximumFractionDigits: 0,
})

const numberFormatter = new Intl.NumberFormat(CURRENCY_LOCALE)

export function toDate(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatPrice(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '—'
  return priceFormatter.format(amount)
}

export function formatNumber(value) {
  const amount = Number(value)
  return Number.isFinite(amount) ? numberFormatter.format(amount) : '—'
}

export function formatDay(value) {
  const date = toDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat(CURRENCY_LOCALE, { day: '2-digit' }).format(date)
}

export function formatMonth(value) {
  const date = toDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat(CURRENCY_LOCALE, { month: 'short' }).format(date).toUpperCase()
}

export function formatTime(value) {
  const date = toDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat(CURRENCY_LOCALE, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function formatDate(value, options = {}) {
  const date = toDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat(CURRENCY_LOCALE, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...options,
  }).format(date)
}

export function formatLongDate(value) {
  const date = toDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat(CURRENCY_LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatDateTime(value) {
  const date = toDate(value)
  if (!date) return '—'
  return `${formatDate(date)} · ${formatTime(date)}`
}

export function formatRelative(value) {
  const date = toDate(value)
  if (!date) return '—'
  const now = new Date()
  const diffMs = date.getTime() - now.getTime()
  const diffDays = Math.round(diffMs / 86_400_000)

  if (Math.abs(diffDays) > 30) return formatDate(date)
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Tomorrow'
  if (diffDays === -1) return 'Yesterday'
  return new Intl.RelativeTimeFormat(CURRENCY_LOCALE, { numeric: 'auto' }).format(
    diffDays,
    'day',
  )
}

export function isPast(value) {
  const date = toDate(value)
  return date ? date.getTime() < Date.now() : false
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'EH'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function formatBookingCode(id) {
  const numeric = Number(id)
  if (!Number.isFinite(numeric)) return 'EH-000000'
  return `EH-${String(numeric).padStart(6, '0')}`
}

export function toDateTimeLocalValue(value) {
  const date = toDate(value)
  if (!date) return ''
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

export function fromDateTimeLocalValue(value) {
  if (!value) return ''
  return value.length === 16 ? `${value}:00` : value
}

export function truncate(value, max = 120) {
  const text = String(value ?? '')
  if (text.length <= max) return text
  return `${text.slice(0, max - 3).trimEnd()}...`
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return Number(count) === 1 ? singular : plural
}

export function titleCase(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/(^|\s|[-_/])\S/g, (match) => match.toUpperCase())
}
