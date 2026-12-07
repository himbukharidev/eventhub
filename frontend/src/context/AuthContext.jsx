import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useToast } from './ToastContext'
import { ApiError } from '../lib/api'
import { authStorage, TOKEN_STORAGE_KEYS } from '../lib/authStorage'
import { eventhubApi } from '../lib/eventhubApi'
import { sanitizeToken } from '../lib/normalizers'
import { userFromToken } from '../lib/jwt'

const AuthContext = createContext(null)

function readInitialAuth() {
  try {
    return authStorage.read()
  } catch {
    authStorage.clear()
    return null
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readInitialAuth)
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const signOut = useCallback(
    ({ expired = false } = {}) => {
      authStorage.clear()
      setAuth(null)
      queryClient.clear()

      if (expired) {
        toast({
          variant: 'info',
          title: 'Session ended',
          message: 'Your session expired. Sign in again to keep exploring.',
        })
      }
    },
    [queryClient, toast],
  )

  const signIn = useCallback(
    async ({ userName, userPassword }, { remember = true } = {}) => {
      const response = await eventhubApi.login({
        userName: String(userName).trim(),
        userPassword,
      })

      const token = sanitizeToken(response)
      const user = userFromToken(token)

      if (!token || !user) {
        throw new ApiError('The server returned an unreadable session token.', {
          status: 500,
        })
      }

      if (user.expiresAt && user.expiresAt <= Date.now()) {
        throw new ApiError('The server returned an expired session token.', {
          status: 401,
        })
      }

      authStorage.write(token, remember)
      setAuth({ token, user })
      return user
    },
    [],
  )

  const signUp = useCallback(
    async (payload, { remember = true } = {}) => {
      await eventhubApi.register({
        userName: String(payload.userName).trim(),
        userEmail: String(payload.userEmail).trim(),
        userPassword: payload.userPassword,
        role: payload.role,
      })

      return signIn(
        { userName: payload.userName, userPassword: payload.userPassword },
        { remember },
      )
    },
    [signIn],
  )

  useEffect(() => {
    if (!auth?.user?.expiresAt) return undefined

    const delay = auth.user.expiresAt - Date.now() - 10_000
    const timer = setTimeout(
      () => signOut({ expired: true }),
      Math.max(0, Math.min(delay, 2_147_000_000)),
    )
    return () => clearTimeout(timer)
  }, [auth, signOut])

  useEffect(() => {
    const handleUnauthorized = () => signOut({ expired: true })
    window.addEventListener('eventhub:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('eventhub:unauthorized', handleUnauthorized)
  }, [signOut])

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key && !TOKEN_STORAGE_KEYS.includes(event.key)) return
      setAuth(authStorage.read())
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const value = useMemo(
    () => ({
      user: auth?.user ?? null,
      token: auth?.token ?? null,
      isAuthenticated: Boolean(auth?.token),
      isOrganizer: auth?.user?.role === 'ORGANIZER',
      canHost: auth?.user?.role === 'ORGANIZER',
      signIn,
      signUp,
      signOut,
    }),
    [auth, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
