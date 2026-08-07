import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RoomsPage } from '../features/admin/RoomsPage'

const mockRooms = [
  { id: 1, name: 'Meeting Room A', capacity: 12, facilities: ['Proyektor'], isActive: true },
  { id: 2, name: 'Board Room', capacity: 6, facilities: ['TV'], isActive: false },
]

vi.mock('../services/rooms', () => ({
  fetchRooms: vi.fn(async () => mockRooms),
  createRoom: vi.fn(async () => mockRooms[0]),
  updateRoom: vi.fn(async () => mockRooms[0]),
  deleteRoom: vi.fn(async () => ({ id: 1 })),
}))

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <RoomsPage />
    </QueryClientProvider>,
  )
}

describe('RoomsPage', () => {
  it('renders room rows with active badge', async () => {
    renderPage()
    expect(await screen.findByText('Meeting Room A')).toBeInTheDocument()
    expect(screen.getByText('Board Room')).toBeInTheDocument()
    expect(screen.getByText('Aktif')).toBeInTheDocument()
    expect(screen.getByText('Nonaktif')).toBeInTheDocument()
  })

  it('validates empty name on create', async () => {
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: /ruangan baru/i }))
    fireEvent.click(screen.getByRole('button', { name: /simpan/i }))
    expect(await screen.findByText('Nama ruangan wajib diisi.')).toBeInTheDocument()
  })
})
