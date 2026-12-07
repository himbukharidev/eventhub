function toFiniteNumber(value, fallback = 0) {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : fallback
}

function toCategory(value) {
  return typeof value === 'string' && value ? value.toUpperCase() : 'OTHER'
}

/**
 * EventModel is returned directly by the list endpoint, which means it also
 * carries the organizer's UserModel (including its password hash). The
 * normaliser deliberately keeps only the public fields the interface needs.
 */
export function normalizeEvent(raw = {}, fallbackId = null) {
  const organizerSource = raw.eventOrganizerId ?? raw.organizer ?? null

  return {
    id: raw.eventId ?? raw.id ?? fallbackId,
    name: raw.eventName ?? '',
    description: raw.eventDescription ?? '',
    venue: raw.eventVenue ?? '',
    category: toCategory(raw.eventCategory),
    startTime: raw.eventStartTime ?? null,
    capacity: toFiniteNumber(raw.eventCapacity),
    price: toFiniteNumber(raw.eventPrice),
    createdAt: raw.eventCreatedAt ?? null,
    organizer: organizerSource
      ? {
          id: organizerSource.userId ?? organizerSource.id ?? null,
          userName: organizerSource.userName ?? '',
        }
      : null,
  }
}

export function normalizeEventsPage(raw) {
  if (Array.isArray(raw)) {
    const items = raw.map((event) => normalizeEvent(event))
    return {
      items,
      totalElements: items.length,
      totalPages: 1,
      page: 0,
      pageSize: items.length,
      first: true,
      last: true,
    }
  }

  const content = Array.isArray(raw?.content) ? raw.content : []
  const items = content.map((event) => normalizeEvent(event))

  return {
    items,
    totalElements: toFiniteNumber(raw?.totalElements, items.length),
    totalPages: toFiniteNumber(raw?.totalPages, 1),
    page: toFiniteNumber(raw?.number, 0),
    pageSize: toFiniteNumber(raw?.size, items.length),
    first: raw?.first ?? true,
    last: raw?.last ?? true,
  }
}

export function normalizeBooking(raw = {}) {
  const source = raw && typeof raw === 'object' ? raw : {}

  return {
    id: source.bookingId ?? source.id ?? null,
    eventId: source.eventId ?? source.event?.eventId ?? null,
    quantity: toFiniteNumber(source.quantity ?? source.bookingQuantity, 1),
    status: source.status ?? null,
    createdAt: source.createdAt ?? null,
  }
}

/**
 * POST /auth/login returns a raw String. Depending on content negotiation it
 * can arrive as plain text or as a JSON-encoded string, and might include a
 * Bearer prefix. Normalise all three shapes.
 */
export function sanitizeToken(value) {
  if (typeof value !== 'string') return ''

  let token = value.trim()
  if (token.startsWith('"') && token.endsWith('"')) {
    try {
      const parsed = JSON.parse(token)
      if (typeof parsed === 'string') token = parsed.trim()
    } catch {
      /* Keep the original string. */
    }
  }

  return token.replace(/^Bearer\s+/i, '').trim()
}
