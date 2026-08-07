import { api, unwrap } from './api'
import type { User } from '../types'

export function fetchUsers() {
  return unwrap<User[]>(() => api.get('/users'))
}

export function createUser(payload: {
  name: string
  email: string
  password: string
  role: string
  departmentId: number
  isActive?: boolean
}) {
  return unwrap<User>(() => api.post('/users', payload))
}

export function updateUser(
  id: number,
  payload: {
    name: string
    email: string
    role: string
    departmentId: number
    isActive: boolean
    password?: string
  },
) {
  return unwrap<User>(() => api.put(`/users/${id}`, payload))
}

export function deleteUser(id: number) {
  return unwrap<{ id: number }>(() => api.delete(`/users/${id}`))
}
