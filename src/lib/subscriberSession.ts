export type SubscriberSession = {
  subscriber_id: number
  subscriber_name: string
  email: string
}

const sessionStorageKey = 'swati-magazine:subscriber-session'

function isSubscriberSession(value: unknown): value is SubscriberSession {
  return (
    typeof value === 'object' &&
    value !== null &&
    'subscriber_id' in value &&
    typeof value.subscriber_id === 'number' &&
    'subscriber_name' in value &&
    typeof value.subscriber_name === 'string' &&
    'email' in value &&
    typeof value.email === 'string'
  )
}

export function getSubscriberSession(): SubscriberSession | null {
  if (typeof window === 'undefined') return null

  const storedSession = window.localStorage.getItem(sessionStorageKey)
  if (!storedSession) return null

  let parsedSession: unknown
  try {
    parsedSession = JSON.parse(storedSession)
  } catch {
    window.localStorage.removeItem(sessionStorageKey)
    return null
  }

  if (isSubscriberSession(parsedSession)) return parsedSession

  window.localStorage.removeItem(sessionStorageKey)
  return null
}

export function saveSubscriberSession(session: SubscriberSession) {
  window.localStorage.setItem(sessionStorageKey, JSON.stringify(session))
}

export function clearSubscriberSession() {
  window.localStorage.removeItem(sessionStorageKey)
}
