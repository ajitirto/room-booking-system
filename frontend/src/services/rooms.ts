import { api, unwrap } from './api'
import type { Room } from '../types'

export function fetchRooms() {
  return unwrap<Room[]>(() => api.get('/rooms'))
}

export function createRoom(payload: {
  name: string
  capacity: number
  facilities: string[]
  isActive?: boolean
}) {
  return unwrap<Room>(() => api.post('/rooms', payload))
}

export function updateRoom(
  id: number,
  payload: {
    name: string
    capacity: number
    facilities: string[]
    isActive: boolean
  },
) {
  return unwrap<Room>(() => api.put(`/rooms/${id}`, payload))
}

export function deleteRoom(id: number) {
  return unwrap<{ id: number }>(() => api.delete(`/rooms/${id}`))
}
