import { expect, test } from '@playwright/test'
import { login, logout, SEED } from '../helpers/login'

test.describe('Autentikasi', () => {
  test('admin login sukses dan mendarat di dashboard', async ({ page }) => {
    await login(page, SEED.admin.email, SEED.admin.password)
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    await expect(page.getByText('Admin Sistem')).toBeVisible()
  })

  test('user biasa login sukses dan tidak melihat menu admin', async ({ page }) => {
    await login(page, SEED.user.email, SEED.user.password)
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    await expect(page.getByText('Persetujuan')).toHaveCount(0)
    await expect(page.getByText('Laporan')).toHaveCount(0)
  })

  test('login gagal dengan password salah menampilkan pesan error', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(SEED.user.email)
    await page.getByLabel('Password').fill('wrong-password')
    await page.getByRole('button', { name: 'Masuk' }).click()
    await expect(page.getByText(/Email atau password salah/i)).toBeVisible()
    await expect(page).toHaveURL(/\/login/)
  })

  test('validasi form: email kosong / format salah', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('button', { name: 'Masuk' }).click()
    await expect(page.getByText('Email wajib diisi.')).toBeVisible()
    await expect(page.getByText('Password wajib diisi.')).toBeVisible()

    await page.getByLabel('Email').fill('bukan-email')
    await page.getByLabel('Password').fill('x')
    await page.getByRole('button', { name: 'Masuk' }).click()
    await expect(page.getByText('Format email tidak valid.')).toBeVisible()
  })

  test('logout mengembalikan ke halaman login', async ({ page }) => {
    await login(page, SEED.admin.email, SEED.admin.password)
    await logout(page)
    await expect(page.getByRole('heading', { name: 'Masuk' })).toBeVisible()
  })
})

test.describe('Route guard', () => {
  test('halaman terproteksi mengarahkan user anonim ke /login', async ({ page }) => {
    await page.goto('/booking')
    await expect(page).toHaveURL(/\/login/)
  })

  test('halaman admin memblokir user biasa (redirect ke dashboard)', async ({ page }) => {
    await login(page, SEED.user.email, SEED.user.password)
    await page.goto('/admin/ruangan')
    // RequireAdmin redirects non-admins away; landing page is dashboard.
    await expect(page).toHaveURL(/\/$/, { timeout: 10_000 })
  })
})
