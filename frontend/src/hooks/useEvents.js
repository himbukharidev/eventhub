import { useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { eventhubApi } from '../lib/eventhubApi'
import { QUERY_KEYS } from '../lib/constants'

function findCachedEvent(queryClient, id) {
  const page = queryClient.getQueryData(QUERY_KEYS.events)
  return page?.items?.find((event) => String(event.id) === String(id))
}

function eventDetailOptions(id, queryClient) {
  return {
    queryKey: QUERY_KEYS.event(id),
    queryFn: async ({ signal }) => {
      const event = await eventhubApi.getEvent(id, signal)
      if (event.organizer) return event

      const cached = findCachedEvent(queryClient, id)
      return cached?.organizer ? { ...event, organizer: cached.organizer } : event
    },
    staleTime: 2 * 60_000,
  }
}

export function useEvents({ enabled = true } = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.events,
    queryFn: ({ signal }) => eventhubApi.getEvents(signal),
    enabled,
  })
}

export function useEvent(id, { enabled = true } = {}) {
  const queryClient = useQueryClient()

  return useQuery({
    ...eventDetailOptions(id, queryClient),
    enabled: Boolean(id) && enabled,
    placeholderData: () => findCachedEvent(queryClient, id),
  })
}

export function usePrefetchEvent() {
  const queryClient = useQueryClient()

  return useCallback(
    (id) => {
      if (!id) return
      queryClient.prefetchQuery(eventDetailOptions(id, queryClient))
    },
    [queryClient],
  )
}

export { eventDetailOptions }
