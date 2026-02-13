import { useEffect, useState } from 'react'
import { blink } from '@/lib/blink'
import { BlinkUser } from '@blinkdotnew/sdk'

export function useAuth() {
  const [user, setUser] = useState<BlinkUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)

  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged((state) => {
      setUser(state.user)
      setLoading(state.isLoading)
      setAuthenticated(state.isAuthenticated)
    })
    return unsubscribe
  }, [])

  return { user, loading, authenticated, login: () => blink.auth.login(), logout: () => blink.auth.signOut() }
}
