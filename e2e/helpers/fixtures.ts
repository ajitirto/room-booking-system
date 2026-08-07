import { test as base, type Page } from '@playwright/test'
import { api, type ApiLoginResponse } from './api'
import { SEED } from './login'

export interface AuthFixtures {
  /** Logged-in admin session (token injected directly). */
  adminPage: Page
  /** Logged-in regular user session (token injected directly). */
  userPage: Page
  /** Raw login payloads for API-level work. */
  adminAuth: ApiLoginResponse
  userAuth: ApiLoginResponse
}

/**
 * Playwright fixtures that pre-authenticate pages via the API.
 * The backend must be running on localhost:5000 (docker compose up -d).
 */
export const test = base.extend<AuthFixtures>({
  adminAuth: async ({}, use) => {
    const auth = await api.login(SEED.admin.email, SEED.admin.password)
    await use(auth)
  },
  userAuth: async ({}, use) => {
    const auth = await api.login(SEED.user.email, SEED.user.password)
    await use(auth)
  },
  adminPage: async ({ browser }, use) => {
    const ctx = await browser.newContext()
    const page = await ctx.newPage()
    const auth = await api.login(SEED.admin.email, SEED.admin.password)
    await page.addInitScript((token) => localStorage.setItem('rbs_token', token), auth.accessToken)
    await use(page)
    await ctx.close()
  },
  userPage: async ({ browser }, use) => {
    const ctx = await browser.newContext()
    const page = await ctx.newPage()
    const auth = await api.login(SEED.user.email, SEED.user.password)
    await page.addInitScript((token) => localStorage.setItem('rbs_token', token), auth.accessToken)
    await use(page)
    await ctx.close()
  },
})

export { expect } from '@playwright/test'
