import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { DepartmentsPage } from '../features/admin/DepartmentsPage'

vi.mock('../services/departments', () => ({
  fetchDepartments: vi.fn(async () => [
    { id: 1, name: 'IT' },
    { id: 2, name: 'HR' },
  ]),
  createDepartment: vi.fn(async () => ({ id: 3, name: 'X' })),
  updateDepartment: vi.fn(async () => ({ id: 1, name: 'X' })),
  deleteDepartment: vi.fn(async () => ({ id: 1 })),
}))

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <DepartmentsPage />
    </QueryClientProvider>,
  )
}

describe('DepartmentsPage', () => {
  it('renders seeded departments', async () => {
    renderPage()
    expect(await screen.findByText('IT')).toBeInTheDocument()
    expect(screen.getByText('HR')).toBeInTheDocument()
  })

  it('validates empty name', async () => {
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: /departemen baru/i }))
    fireEvent.click(screen.getByRole('button', { name: /simpan/i }))
    expect(await screen.findByText('Nama departemen wajib diisi.')).toBeInTheDocument()
  })
})
