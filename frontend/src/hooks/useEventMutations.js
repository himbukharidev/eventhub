import { useMutation, useQueryClient } from '@tanstack/react-query'
import { eventhubApi } from '../lib/eventhubApi'
import { QUERY_KEYS } from '../lib/constants'

export function useCreateEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload) => eventhubApi.createEvent(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.events })
    },
  })
}

export function useUpdateEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }) => eventhubApi.updateEvent(id, payload),
    onSuccess: (_event, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.event(variables.id) })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.events })
    },
  })
}

export function useDeleteEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => eventhubApi.deleteEvent(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: QUERY_KEYS.event(id) })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.events })
    },
  })
}
