import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BookingsPage } from '../features/bookings/BookingsPage'
import { AuthProvider } from '../features/auth/AuthContext'

const mockBookings = [
  {
    id: 1,
    roomId: 1,
    roomName: 'Meeting Room A',
    userId: 2,
    userName: 'User Satu',
    departmentId: 2,
    departmentName: 'HR',
    startTime: '2026-08-07T10:00:00Z',
    endTime: '2026-08-07T12:00:00Z',
    status: 'Approved',
    purpose: 'Rapat Sprint',
    rejectionReason: null,
  },
]

vi.mock('../services/bookings', () => ({
  fetchBookings: vi.fn(async () => mockBookings),
  createBooking: vi.fn(async () => mockBookings[0]),
  cancelBooking: vi.fn(async () => mockBookings[0]),
}))

vi.mock('../services/rooms', () => ({
  fetchRooms: vi.fn(async () => [
    { id: 1, name: 'Meeting Room A', capacity: 12, facilities: [], isActive: true },
  ]),
}))

vi.mock('../services/auth', () => ({
  fetchMe: vi.fn(async () => ({
    id: 2,
    name: 'User Satu',
    email: 'user1@example.com',
    role: 'User',
    departmentId: 2,
    departmentName: 'HR',
    isActive: true,
  })),
}))

function renderPage() {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <BookingsPage />
      </AuthProvider>
    </QueryClientProvider>,
  )
}

describe('BookingsPage', () => {
  it('renders bookings list from API', async () => {
    renderPage()
    expect(await screen.findByText('Rapat Sprint')).toBeInTheDocument()
    expect(screen.getByText('Meeting Room A')).toBeInTheDocument()
  })

  it('opens create modal and validates empty form', async () => {
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: /booking baru/i }))

    fireEvent.click(screen.getByRole('button', { name: /ajukan booking/i }))

    expect(await screen.findByText('Pilih ruangan.')).toBeInTheDocument()
    expect(screen.getByText('Keperluan wajib diisi.')).toBeInTheDocument()
  })
})
