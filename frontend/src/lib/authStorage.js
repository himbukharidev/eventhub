import { isTokenExpired, userFromToken } from './jwt'

const LOCAL_TOKEN_KEY = 'eventhub.token'
const SESSION_TOKEN_KEY = 'eventhub.token.session'

function storageFor(persistent) {
  try {
    return persistent ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

function readFromStorage(storage, key) {
  try {
    return storage?.getItem(key) ?? null
  } catch {
    return null
  }
}

function writeToStorage(storage, key, value) {
  try {
    storage?.setItem(key, value)
  } catch {
    /* Storage can be unavailable in private mode. Auth still works in memory. */
  }
}

function removeFromStorage(storage, key) {
  try {
    storage?.removeItem(key)
  } catch {
    /* No-op. */
  }
}

export const TOKEN_STORAGE_KEYS = [LOCAL_TOKEN_KEY, SESSION_TOKEN_KEY]

export const authStorage = {
  readToken() {
    const local = storageFor(true)
    const session = storageFor(false)
    const token =
      readFromStorage(session, SESSION_TOKEN_KEY) || readFromStorage(local, LOCAL_TOKEN_KEY)

    if (!token) return null
    if (isTokenExpired(token)) {
      this.clear()
      return null
    }
    return token
  },

  read() {
    const token = this.readToken()
    if (!token) return null

    const user = userFromToken(token)
    if (!user) {
      this.clear()
      return null
    }
    return { token, user }
  },

  write(token, persistent = true) {
    this.clear()
    const storage = storageFor(persistent)
    writeToStorage(storage, persistent ? LOCAL_TOKEN_KEY : SESSION_TOKEN_KEY, token)
  },

  clear() {
    removeFromStorage(storageFor(true), LOCAL_TOKEN_KEY)
    removeFromStorage(storageFor(false), SESSION_TOKEN_KEY)
  },
}
