import { test, expect } from '../helpers/fixtures'
import { api } from '../helpers/api'
import { SEED } from '../helpers/login'

test.describe('Kalender', () => {
  test('menampilkan kalender dengan legend status dan filter ruangan', async ({
    adminPage,
  }) => {
    await adminPage.goto('/kalender')
    await expect(adminPage.getByRole('heading', { name: 'Kalender Ruangan' })).toBeVisible()
    // Legend
    await expect(adminPage.getByText('Disetujui')).toBeVisible()
    await expect(adminPage.getByText('Menunggu')).toBeVisible()
    await expect(adminPage.getByText('Ditolak')).toBeVisible()
    await expect(adminPage.getByText('Dibatalkan')).toBeVisible()
    // Room filter select
    const filter = adminPage.getByRole('combobox')
    await expect(filter).toBeVisible()
    await filter.selectOption({ index: 1 })
    // FullCalendar container renders (it uses day-grid table)
    await expect(adminPage.locator('.fc')).toBeVisible()
  })

  test('event booking tampil di kalender (dibuat via API)', async ({ adminPage }) => {
    const auth = await api.login(SEED.admin.email, SEED.admin.password)
    const rooms = await api.listRooms(auth.accessToken)
    const room = rooms.find((r) => r.isActive) ?? rooms[0]

    const start = new Date()
    start.setUTCHours(9, 0, 0, 0)
    const end = new Date(start.getTime() + 60 * 60_000)
    const purpose = `E2E Kalender ${Date.now()}`
    const booking = await api.createBooking(auth.accessToken, {
      roomId: room.id,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      purpose,
    })

    try {
      await adminPage.goto('/kalender')
      await expect(adminPage.locator('.fc')).toBeVisible()
      // Event title rendered by FullCalendar as .fc-event-title
      await expect(adminPage.locator('.fc-event').filter({ hasText: purpose }).first()).toBeVisible()
    } finally {
      // Cleanup: cancel the booking so the calendar stays deterministic
      await api.cancelBooking(auth.accessToken, booking.id).catch(() => {})
    }
  })
})
