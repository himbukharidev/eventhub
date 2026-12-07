import { apiRequest } from './api'
import {
  normalizeBooking,
  normalizeEvent,
  normalizeEventsPage,
} from './normalizers'

export const eventhubApi = {
  login(credentials) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
      auth: false,
    })
  },

  register(payload) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: payload,
      auth: false,
    })
  },

  getEvents(signal) {
    return apiRequest('/events', { signal }).then(normalizeEventsPage)
  },

  getEvent(id, signal) {
    return apiRequest(`/events/${id}`, { signal }).then((raw) =>
      normalizeEvent(raw, Number(id)),
    )
  },

  createEvent(payload) {
    return apiRequest('/events', { method: 'POST', body: payload }).then((raw) =>
      normalizeEvent(raw),
    )
  },

  updateEvent(id, payload) {
    return apiRequest(`/events/${id}`, { method: 'PUT', body: payload }).then((raw) =>
      normalizeEvent(raw, Number(id)),
    )
  },

  deleteEvent(id) {
    return apiRequest(`/events/${id}`, { method: 'DELETE' })
  },

  getMyBookings(signal) {
    return apiRequest('/bookings/me', { signal }).then((raw) =>
      Array.isArray(raw) ? raw.map(normalizeBooking) : [],
    )
  },

  createBooking(eventId, quantity) {
    return apiRequest(`/events/${eventId}/bookings`, {
      method: 'POST',
      body: { bookingQuantity: quantity },
    }).then(normalizeBooking)
  },

  cancelBooking(id) {
    return apiRequest(`/bookings/${id}/cancel`, { method: 'PATCH' })
  },
}
