import { createContext } from 'react'
import type { User } from '../types'

export interface AuthState {
  /** undefined while the session is being checked, null when signed out */
  user: User | null | undefined
  login: (email: string, password: string) => Promise<User>
  register: (name: string, email: string, password: string) => Promise<User>
  logout: () => Promise<void>
  setUser: (user: User) => void
}

export const AuthContext = createContext<AuthState | null>(null)
