import { test, expect } from '../helpers/fixtures'

test.describe('Dashboard', () => {
  test('menampilkan kartu statistik untuk admin', async ({ adminPage }) => {
    await adminPage.goto('/')
    await expect(adminPage.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    await expect(adminPage.getByText('Total Booking', { exact: true }).first()).toBeVisible()
    await expect(adminPage.getByText('Disetujui', { exact: true }).first()).toBeVisible()
    await expect(adminPage.getByText('Menunggu', { exact: true }).first()).toBeVisible()
    await expect(adminPage.getByText('Tingkat Hunian', { exact: true }).first()).toBeVisible()
  })

  test('sidebar admin menampilkan semua menu, user biasa tidak', async ({
    adminPage,
    userPage,
  }) => {
    await adminPage.goto('/')
    for (const menu of ['Dashboard', 'Kalender', 'Booking Saya', 'Persetujuan', 'Ruangan', 'Pengguna', 'Departemen', 'Laporan']) {
      await expect(adminPage.getByRole('link', { name: menu, exact: true })).toBeVisible()
    }

    await userPage.goto('/')
    for (const menu of ['Dashboard', 'Kalender', 'Booking Saya']) {
      await expect(userPage.getByRole('link', { name: menu, exact: true })).toBeVisible()
    }
    for (const menu of ['Persetujuan', 'Ruangan', 'Pengguna', 'Departemen', 'Laporan']) {
      await expect(userPage.getByRole('link', { name: menu, exact: true })).toHaveCount(0)
    }
  })
})
