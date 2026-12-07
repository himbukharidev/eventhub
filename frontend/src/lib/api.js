import { authStorage } from './authStorage'
import { API_BASE } from './constants'

const DEFAULT_TIMEOUT = 20_000

export class ApiError extends Error {
  constructor(message, { status = 0, data = null, url = '' } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
    this.url = url
  }
}

function genericMessageForStatus(status) {
  switch (status) {
    case 400:
      return 'The request was rejected. Please check the details and try again.'
    case 401:
      return 'Your session has expired. Please sign in again.'
    case 403:
      return "You don't have permission to do that."
    case 404:
      return "We couldn't find what you were looking for."
    case 409:
      return 'That request conflicts with something that already exists.'
    case 500:
    case 502:
    case 503:
      return 'The server ran into a problem. Please try again in a moment.'
    default:
      return 'Something went wrong. Please try again.'
  }
}

function messageFromPayload(payload, status) {
  if (typeof payload === 'string' && payload.trim()) {
    const trimmed = payload.trim()
    if (trimmed.startsWith('<') || /<!doctype/i.test(trimmed)) {
      return genericMessageForStatus(status)
    }
    return trimmed.length > 240 ? `${trimmed.slice(0, 237)}...` : trimmed
  }

  if (payload && typeof payload === 'object') {
    if (Array.isArray(payload.errors) && payload.errors.length > 0) {
      const first = payload.errors[0]
      if (typeof first === 'string') return first
      if (first?.defaultMessage) return first.defaultMessage
    }

    for (const key of ['message', 'detail', 'error', 'title']) {
      if (typeof payload[key] === 'string' && payload[key].trim()) {
        return payload[key].trim()
      }
    }
  }

  return genericMessageForStatus(status)
}

function parseResponseBody(text, contentType) {
  if (!text) return null

  const trimmed = text.trim()
  const looksLikeJson =
    contentType.includes('application/json') ||
    trimmed.startsWith('{') ||
    trimmed.startsWith('[') ||
    (trimmed.startsWith('"') && trimmed.endsWith('"'))

  if (!looksLikeJson) return text

  try {
    return JSON.parse(trimmed)
  } catch {
    return text
  }
}

/**
 * Thin fetch wrapper for the EventHub API.
 *
 * - Same-origin `/api` requests (Vite proxies to Spring Boot in development).
 * - In-memory auth token is read per request, never baked into a client instance.
 * - Combines React Query's AbortSignal with a request timeout.
 * - Clears local auth and broadcasts an `eventhub:unauthorized` event on 401.
 */
export async function apiRequest(
  path,
  { method = 'GET', body, auth = true, headers = {}, signal, timeout = DEFAULT_TIMEOUT } = {},
) {
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeout)

  const forwardAbort = () => controller.abort(signal?.reason)
  if (signal) {
    if (signal.aborted) forwardAbort()
    else signal.addEventListener('abort', forwardAbort, { once: true })
  }

  try {
    const token = auth ? authStorage.readToken() : null
    const requestHeaders = { Accept: 'application/json, text/plain', ...headers }
    let requestBody

    if (body !== undefined) {
      if (typeof FormData !== 'undefined' && body instanceof FormData) {
        requestBody = body
      } else {
        requestHeaders['Content-Type'] = 'application/json'
        requestBody = JSON.stringify(body)
      }
    }

    if (token) requestHeaders.Authorization = `Bearer ${token}`

    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: requestHeaders,
      body: requestBody,
      signal: controller.signal,
      credentials: 'same-origin',
    })

    const text = await response.text()
    const payload = parseResponseBody(text, response.headers.get('content-type') ?? '')

    if (!response.ok) {
      if (response.status === 401 && auth) {
        authStorage.clear()
        window.dispatchEvent(new Event('eventhub:unauthorized'))
      }
      throw new ApiError(messageFromPayload(payload, response.status), {
        status: response.status,
        data: payload,
        url: path,
      })
    }

    return payload
  } catch (error) {
    if (error instanceof ApiError) throw error

    if (error?.name === 'AbortError') {
      if (signal?.aborted) throw error
      if (timedOut) {
        throw new ApiError('The server took too long to respond.', {
          status: 0,
          url: path,
        })
      }
    }

    throw new ApiError('Unable to reach the EventHub server. Please try again.', {
      status: 0,
      url: path,
    })
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', forwardAbort)
  }
}
