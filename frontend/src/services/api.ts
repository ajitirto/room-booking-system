import axios, { AxiosError } from 'axios'
import type { ApiResponse } from '../types'

export const API_URL = import.meta.env.VITE_API_URL ?? '/api/v1'

export class ApiError extends Error {
  status: number
  errors: string[]

  constructor(message: string, status: number, errors: string[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

const TOKEN_KEY = 'rbs_token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Normalize errors + handle 401
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    if (error.response?.status === 401) {
      tokenStorage.clear()
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }
    const data = error.response?.data
    const message =
      data?.message ??
      (error.code === 'ERR_NETWORK'
        ? 'Tidak dapat terhubung ke server.'
        : 'Terjadi kesalahan pada server.')
    return Promise.reject(
      new ApiError(message, error.response?.status ?? 0, data?.errors ?? []),
    )
  },
)

export function unwrap<T>(fn: () => Promise<{ data: ApiResponse<T> }>): Promise<T> {
  return fn().then((r) => r.data.data)
}
