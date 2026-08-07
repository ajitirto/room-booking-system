import { describe, expect, it } from 'vitest'
import { api, ApiError, tokenStorage } from '../services/api'

describe('tokenStorage', () => {
  it('persists and clears token', () => {
    tokenStorage.set('abc')
    expect(tokenStorage.get()).toBe('abc')
    tokenStorage.clear()
    expect(tokenStorage.get()).toBeNull()
  })
})

describe('ApiError', () => {
  it('carries status and errors', () => {
    const err = new ApiError('boom', 409, ['collision'])
    expect(err.status).toBe(409)
    expect(err.errors).toEqual(['collision'])
    expect(err.message).toBe('boom')
  })
})

describe('api instance', () => {
  it('has JSON content-type and api/v1 base', () => {
    expect(api.defaults.baseURL).toBe('/api/v1')
    expect(api.defaults.headers['Content-Type']).toBe('application/json')
  })
})
