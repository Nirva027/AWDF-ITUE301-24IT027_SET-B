import { useCallback, useMemo, useState } from 'react'
import { apiRequest } from '../api.js'
import AuthContext from './authContext.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [role, setRole] = useState(null)

  const login = useCallback(async (credentials) => {
    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })

    if (!result?.token || !result?.user?.role) {
      throw new Error('The login response is missing a token or user role.')
    }

    setUser(result.user)
    setToken(result.token)
    setRole(result.user.role)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setToken(null)
    setRole(null)
  }, [])

  const value = useMemo(
    () => ({ user, token, role, login, logout }),
    [user, token, role, login, logout],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
