import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LoginPage } from '../features/auth/LoginPage'
import { AuthProvider } from '../features/auth/AuthContext'

// Mock the auth service used by the provider
vi.mock('../services/auth', () => ({
  login: vi.fn(async (email: string, password: string) => {
    if (email === 'admin@example.com' && password === 'Admin123!') {
      return {
        accessToken: 'token',
        user: { id: 1, name: 'Admin', email, role: 'Admin' },
      }
    }
    throw new Error('Email atau password salah.')
  }),
  fetchMe: vi.fn(async () => {
    throw new Error('unauth')
  }),
}))

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<div>Dashboard Home</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('LoginPage', () => {
  it('renders the login form', () => {
    renderLogin()
    expect(screen.getByRole('heading', { name: 'Masuk' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
  })

  it('shows validation errors for empty fields', async () => {
    renderLogin()
    fireEvent.click(screen.getByRole('button', { name: /masuk/i }))
    expect(await screen.findByText('Email wajib diisi.')).toBeInTheDocument()
    expect(screen.getByText('Password wajib diisi.')).toBeInTheDocument()
  })

  it('navigates to dashboard on successful login', async () => {
    renderLogin()
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'admin@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'Admin123!' },
    })
    fireEvent.click(screen.getByRole('button', { name: /masuk/i }))

    await waitFor(() => {
      expect(screen.getByText('Dashboard Home')).toBeInTheDocument()
    })
  })
})
