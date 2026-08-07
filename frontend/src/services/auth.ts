import { api, unwrap } from './api'
import type { LoginResponse, User } from '../types'

export function login(email: string, password: string) {
  return unwrap<LoginResponse>(() =>
    api.post('/auth/login', { email, password }),
  )
}

export function fetchMe() {
  return unwrap<User>(() => api.get('/auth/me'))
}
