import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { CalendarPage } from '../features/calendar/CalendarPage'

vi.mock('../services/bookings', () => ({
  fetchCalendar: vi.fn(async () => []),
}))

vi.mock('../services/rooms', () => ({
  fetchRooms: vi.fn(async () => [
    { id: 1, name: 'Meeting Room A', capacity: 12, facilities: [], isActive: true },
  ]),
}))

// FullCalendar needs real DOM sizing; stub it out for the unit test.
vi.mock('@fullcalendar/react', () => ({
  default: () => <div data-testid="fullcalendar-mock">Kalender</div>,
}))

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <CalendarPage />
    </QueryClientProvider>,
  )
}

describe('CalendarPage', () => {
  it('renders the calendar title and room filter', async () => {
    renderPage()
    expect(await screen.findByText('Kalender Ruangan')).toBeInTheDocument()
    expect(await screen.findByText('Meeting Room A')).toBeInTheDocument()
  })

  it('renders status legend', async () => {
    renderPage()
    expect(await screen.findByText('Disetujui')).toBeInTheDocument()
    expect(screen.getByText('Menunggu')).toBeInTheDocument()
  })
})
