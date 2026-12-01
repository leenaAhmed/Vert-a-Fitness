import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ApiError } from '../api/client'
import { authApi } from '../api/endpoints'
import type { User } from '../types'
import { AuthContext } from './authState'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null | undefined>(undefined)

  useEffect(() => {
    authApi
      .me()
      .then(setUserState)
      .catch((err) => {
        if (!(err instanceof ApiError && err.status === 401)) console.error(err)
        setUserState(null)
      })
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const u = await authApi.login(email, password)
    setUserState(u)
    return u
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    const u = await authApi.register(name, email, password)
    setUserState(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    setUserState(null)
  }, [])

  const value = useMemo(
    () => ({ user, login, register, logout, setUser: setUserState as (u: User) => void }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
