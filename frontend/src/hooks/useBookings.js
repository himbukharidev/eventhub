import { useMemo } from 'react'
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { eventhubApi } from '../lib/eventhubApi'
import { QUERY_KEYS } from '../lib/constants'
import { eventDetailOptions } from './useEvents'

export function useMyBookings({ enabled = true } = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.myBookings,
    queryFn: ({ signal }) => eventhubApi.getMyBookings(signal),
    enabled,
  })
}

export function useCreateBooking() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ eventId, quantity }) => eventhubApi.createBooking(eventId, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.myBookings })
    },
  })
}

export function useCancelBooking() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (bookingId) => eventhubApi.cancelBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.myBookings })
    },
  })
}

/**
 * The bookings API only returns an eventId, so hydrate each booking with the
 * event detail endpoint. Cached list items are used as instant placeholders.
 */
export function useBookingEvents(bookings) {
  const queryClient = useQueryClient()

  const ids = useMemo(
    () =>
      Array.from(
        new Set(
          (bookings ?? [])
            .map((booking) => booking.eventId)
            .filter((id) => id !== null && id !== undefined),
        ),
      ),
    [bookings],
  )

  const queries = useQueries({
    queries: ids.map((id) => ({
      ...eventDetailOptions(id),
      enabled: Boolean(id),
      placeholderData: () => {
        const page = queryClient.getQueryData(QUERY_KEYS.events)
        return page?.items?.find((event) => String(event.id) === String(id))
      },
    })),
  })

  const eventsById = useMemo(() => {
    const lookup = new Map()
    ids.forEach((id, index) => {
      const event = queries[index]?.data
      if (event) lookup.set(String(id), event)
    })
    return lookup
  }, [ids, queries])

  return { eventsById, isLoading: queries.some((query) => query.isLoading) }
}
