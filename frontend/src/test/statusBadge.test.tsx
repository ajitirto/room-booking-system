import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatusBadge } from '../components/common/StatusBadge'

describe('StatusBadge', () => {
  it.each([
    ['Approved', 'Disetujui'],
    ['Pending', 'Menunggu'],
    ['Rejected', 'Ditolak'],
    ['Cancelled', 'Dibatalkan'],
  ])('maps %s to %s', (status, label) => {
    render(<StatusBadge status={status} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })
})
