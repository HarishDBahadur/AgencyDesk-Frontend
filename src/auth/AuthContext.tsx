import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, clearToken, getToken, setToken } from '../lib/api'
import type { Me, MyAgency } from '../lib/types'

interface AuthContextValue {
  me: Me | null
  agencies: MyAgency[]
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  refreshAgencies: () => Promise<MyAgency[]>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null)
  const [agencies, setAgencies] = useState<MyAgency[]>([])
  const [loading, setLoading] = useState(true)

  const refreshAgencies = useCallback(async () => {
    const list = await api.get<MyAgency[]>('/agencies')
    setAgencies(list)
    return list
  }, [])

  useEffect(() => {
    async function bootstrap() {
      if (!getToken()) {
        setLoading(false)
        return
      }
      try {
        const [meResp] = await Promise.all([api.get<Me>('/auth/me'), refreshAgencies()])
        setMe(meResp)
      } catch {
        clearToken()
      } finally {
        setLoading(false)
      }
    }
    bootstrap()
  }, [refreshAgencies])

  async function login(email: string, password: string) {
    const resp = await api.post<{ access_token: string }>('/auth/login', { email, password })
    setToken(resp.access_token)
    const [meResp] = await Promise.all([api.get<Me>('/auth/me'), refreshAgencies()])
    setMe(meResp)
  }

  function logout() {
    clearToken()
    setMe(null)
    setAgencies([])
  }

  return (
    <AuthContext.Provider value={{ me, agencies, loading, login, logout, refreshAgencies }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
