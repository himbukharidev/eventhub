export function getSafeRedirect(value, fallback = '/dashboard') {
  if (typeof value !== 'string') return fallback
  if (!value.startsWith('/') || value.startsWith('//')) return fallback
  if (value.startsWith('/login') || value.startsWith('/register')) return fallback
  return value
}
