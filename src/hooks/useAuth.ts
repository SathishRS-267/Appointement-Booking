import { useState, useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { getCurrentUser, signOut as authSignOut } from '../lib/auth'
import type { User } from '../lib/auth'

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const result = await getCurrentUser()
        if (result.success && result.user) {
          setUser(result.user)
        }
      } else {
        setUser(null)
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const logout = async () => {
    await authSignOut()
    setUser(null)
  }

  return {
    user,
    loading,
    logout,
    isAuthenticated: !!user,
  }
}
