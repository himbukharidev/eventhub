function base64UrlToBytes(input) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/')
  const withPadding = padded.padEnd(padded.length + ((4 - (padded.length % 4)) % 4), '=')
  const binary = atob(withPadding)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return bytes
}

export function decodeJwt(token) {
  if (typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length < 2) return null

  try {
    const payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[1])))
    return payload && typeof payload === 'object' ? payload : null
  } catch {
    return null
  }
}

export function userFromToken(token) {
  const payload = decodeJwt(token)
  if (!payload) return null

  const role = typeof payload.role === 'string' ? payload.role.toUpperCase() : null
  if (!payload.sub || !role) return null

  return {
    username: String(payload.sub),
    role,
    issuedAt: Number.isFinite(payload.iat) ? payload.iat * 1000 : null,
    expiresAt: Number.isFinite(payload.exp) ? payload.exp * 1000 : null,
  }
}

export function isTokenExpired(token, skewMs = 0) {
  const payload = decodeJwt(token)
  if (!payload) return true
  if (!Number.isFinite(payload.exp)) return false
  return payload.exp * 1000 - skewMs <= Date.now()
}
