import { api, unwrap } from './api'
import type { Department } from '../types'

export function fetchDepartments() {
  return unwrap<Department[]>(() => api.get('/departments'))
}

export function createDepartment(name: string) {
  return unwrap<Department>(() => api.post('/departments', { name }))
}

export function updateDepartment(id: number, name: string) {
  return unwrap<Department>(() => api.put(`/departments/${id}`, { name }))
}

export function deleteDepartment(id: number) {
  return unwrap<{ id: number }>(() => api.delete(`/departments/${id}`))
}
