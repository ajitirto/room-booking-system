/**
 * Direct API helpers for E2E setup/cleanup.
 * Talks to the backend container (localhost:5000) to seed or clean data
 * without going through the UI, keeping tests fast and deterministic.
 */

export const API_BASE = 'http://localhost:5000/api/v1'

export interface ApiUser {
  id: number
  name: string
  email: string
  role: 'Admin' | 'User'
  departmentName?: string
}

export interface ApiLoginResponse {
  accessToken: string
  user: ApiUser
}

export interface ApiBooking {
  id: number
  roomId: number
  roomName: string
  startTime: string
  endTime: string
  purpose: string
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled'
  userId?: number
  userName?: string
  rejectionReason?: string | null
}

export interface ApiRoom {
  id: number
  name: string
  capacity: number
  facilities: string[]
  isActive: boolean
}

export interface ApiDepartment {
  id: number
  name: string
}

const JSON_HEADERS = { 'Content-Type': 'application/json' }

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  token?: string,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...JSON_HEADERS,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const json = (await res.json().catch(() => ({}))) as {
    success?: boolean
    data?: T
    message?: string
    errors?: string[]
  }

  if (!res.ok || json.success === false) {
    throw new Error(
      `${method} ${path} -> ${res.status}: ${json.message ?? JSON.stringify(json.errors ?? '')}`,
    )
  }
  return json.data as T
}

export const api = {
  login: (email: string, password: string) =>
    request<ApiLoginResponse>('POST', '/auth/login', { email, password }),

  // --- bookings ---
  listBookings: (token: string, params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString()
    return request<ApiBooking[]>('GET', `/bookings${qs ? `?${qs}` : ''}`, undefined, token)
  },
  createBooking: (
    token: string,
    payload: { roomId: number; startTime: string; endTime: string; purpose: string },
  ) => request<ApiBooking>('POST', '/bookings', payload, token),
  updateBookingStatus: (
    token: string,
    id: number,
    status: 'Approved' | 'Rejected',
    reason?: string,
  ) => request<ApiBooking>('PUT', `/bookings/${id}/status`, { status, reason }, token),
  cancelBooking: (token: string, id: number) =>
    request<ApiBooking>('PUT', `/bookings/${id}/cancel`, {}, token),

  // --- rooms ---
  listRooms: (token?: string) => request<ApiRoom[]>('GET', '/rooms', undefined, token),
  createRoom: (token: string, room: { name: string; capacity: number; facilities?: string[]; isActive?: boolean }) =>
    request<ApiRoom>('POST', '/rooms', room, token),
  deleteRoom: (token: string, id: number) =>
    request<ApiRoom>('DELETE', `/rooms/${id}`, undefined, token),

  // --- departments ---
  listDepartments: (token?: string) =>
    request<ApiDepartment[]>('GET', '/departments', undefined, token),
  createDepartment: (token: string, name: string) =>
    request<ApiDepartment>('POST', '/departments', { name }, token),
  deleteDepartment: (token: string, id: number) =>
    request<ApiDepartment>('DELETE', `/departments/${id}`, undefined, token),

  // --- users (admin) ---
  createUser: (
    token: string,
    user: {
      name: string
      email: string
      password: string
      role: 'Admin' | 'User'
      departmentId: number
    },
  ) => request<ApiUser>('POST', '/users', user, token),
  listUsers: (token: string) => request<ApiUser[]>('GET', '/users', undefined, token),
  deleteUser: (token: string, id: number) =>
    request<ApiUser>('DELETE', `/users/${id}`, undefined, token),
}

/** UTC now; used to build future test time slots. */
export function utcNow(): Date {
  return new Date()
}

/** Add minutes to a Date and return ISO (UTC). */
export function addMinutes(date: Date, minutes: number): string {
  return new Date(date.getTime() + minutes * 60_000).toISOString()
}

/** Add days to a Date and return ISO (UTC). */
export function addDays(date: Date, days: number): string {
  return new Date(date.getTime() + days * 86_400_000).toISOString()
}

/** Human-friendly unique suffix to avoid collisions between runs. */
export function uniqueSuffix(): string {
  return new Date().toISOString().replace(/[-:.TZ]/g, '').slice(8, 18)
}

/** Format Date as local "YYYY-MM-DDTHH:mm" for <input type="datetime-local">. */
export function toLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  )
}

/**
 * Find a free 2-hour window in the next 7 days for a given room by scanning
 * existing bookings (no write probes — safe for parallel runs).
 * Returns { start, end } as Date objects.
 */
// Global counter so parallel tests pick different start offsets (avoids
// same-slot races when tests run with fullyParallel).
let slotCall = 0

export async function findFreeSlot(token: string, roomId: number): Promise<{ start: Date; end: Date }> {
  const bookings = await api.listBookings(token)
  // Only Pending/Approved block the room; other statuses release the slot.
  const taken: Array<[number, number]> = bookings
    .filter((b) => b.roomId === roomId && (b.status === 'Pending' || b.status === 'Approved'))
    .map((b) => [new Date(b.startTime).getTime(), new Date(b.endTime).getTime()])

  const now = Date.now()
  // Align search to the next full hour; different calls start at different
  // hours (4h apart) so parallel tests do not target the same slot.
  const base = Math.ceil((now + 60 * 60_000) / (60 * 60_000)) * 60 * 60_000
  const shift = ((slotCall++ % 6) * 4) * 60 * 60_000
  for (let offset = 0; offset < 24 * 7; offset += 2) {
    const s = base + shift + offset * 60 * 60_000
    const e = s + 2 * 60 * 60_000
    const collides = taken.some(([ts, te]) => s < te && e > ts)
    if (!collides) {
      return { start: new Date(s), end: new Date(e) }
    }
  }
  throw new Error(`No free 2h slot for room ${roomId} in the next 7 days`)
}
