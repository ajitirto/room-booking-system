import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ApprovalsPage } from '../features/admin/ApprovalsPage'

const mockPending = [
  {
    id: 5,
    roomId: 1,
    roomName: 'Meeting Room A',
    userId: 2,
    userName: 'User Satu',
    departmentId: 2,
    departmentName: 'HR',
    startTime: '2026-08-10T10:00:00Z',
    endTime: '2026-08-10T12:00:00Z',
    status: 'Pending',
    purpose: 'Rapat Klien',
    rejectionReason: null,
  },
]

vi.mock('../services/bookings', () => ({
  fetchBookings: vi.fn(async () => mockPending),
  updateBookingStatus: vi.fn(async () => mockPending[0]),
}))

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <ApprovalsPage />
    </QueryClientProvider>,
  )
}

describe('ApprovalsPage', () => {
  it('renders pending bookings', async () => {
    renderPage()
    expect(await screen.findByText('Rapat Klien')).toBeInTheDocument()
    expect(screen.getByText('User Satu')).toBeInTheDocument()
  })

  it('requires reason when rejecting', async () => {
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: /tolak/i }))

    // Submit reject modal without reason
    fireEvent.click(screen.getByRole('button', { name: /tolak booking/i }))

    expect(await screen.findByText('Alasan penolakan wajib diisi.')).toBeInTheDocument()
  })
})
