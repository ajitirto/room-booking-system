import { api, unwrap } from './api'
import type { Booking, BookingStatus } from '../types'

export interface CalendarParams {
  start: string
  end: string
  roomId?: number
  departmentId?: number
  status?: string
}

export function fetchCalendar(params: CalendarParams) {
  return unwrap<Booking[]>(() =>
    api.get('/bookings/calendar', { params: cleanParams(params) }),
  )
}

export function fetchBookings(params?: {
  status?: string
  roomId?: number
}) {
  return unwrap<Booking[]>(() =>
    api.get('/bookings', { params: cleanParams(params ?? {}) }),
  )
}

export function fetchBooking(id: number) {
  return unwrap<Booking>(() => api.get(`/bookings/${id}`))
}

export function createBooking(payload: {
  roomId: number
  startTime: string
  endTime: string
  purpose: string
}) {
  return unwrap<Booking>(() => api.post('/bookings', payload))
}

export function updateBookingStatus(
  id: number,
  status: BookingStatus,
  reason?: string,
) {
  return unwrap<Booking>(() =>
    api.put(`/bookings/${id}/status`, { status, reason }),
  )
}

export function cancelBooking(id: number) {
  return unwrap<Booking>(() => api.put(`/bookings/${id}/cancel`))
}

function cleanParams(params: object) {
  const out: Record<string, string | number> = {}
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') out[k] = v as string | number
  }
  return out
}
