import { expect, type Page } from '@playwright/test'

/**
 * UI helpers shared across specs.
 */

export const BASE_URL = 'http://localhost:5173'

export const SEED = {
  admin: { email: 'admin@example.com', password: 'Admin123!', name: 'Admin Sistem' },
  user: { email: 'user1@example.com', password: 'User123!', name: 'User Satu' },
}

/** Log in through the real UI (full E2E path, incl. token storage). */
export async function login(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Masuk' }).click()
  // Dashboard is the landing page after login.
  await expect(page).toHaveURL(/\/$/, { timeout: 15_000 })
}

/** Seed the auth session by injecting the token directly (fast path). */
export async function loginViaToken(page: Page, accessToken: string): Promise<void> {
  await page.addInitScript((token) => {
    localStorage.setItem('rbs_token', token)
  }, accessToken)
}

export async function logout(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByTitle('Keluar').click()
  await expect(page).toHaveURL(/\/login/)
}
