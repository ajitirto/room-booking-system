import { expect } from '../helpers/fixtures'
import { test } from '../helpers/fixtures'
import { api, findFreeSlot, toLocalInput, uniqueSuffix } from '../helpers/api'
import { SEED } from '../helpers/login'

/** Pick an active room from the API. */
async function pickActiveRoom(token: string) {
  const rooms = await api.listRooms(token)
  return rooms.find((r) => r.isActive) ?? rooms[0]
}

test.describe('Booking Saya', () => {
  test('user membuat booking baru lewat UI dan melihatnya di daftar', async ({
    userPage,
  }) => {
    const auth = await api.login(SEED.user.email, SEED.user.password)
    const room = await pickActiveRoom(auth.accessToken)
    const { start, end } = await findFreeSlot(auth.accessToken, room.id)
    const purpose = `E2E Booking ${uniqueSuffix()}`

    await userPage.goto('/booking')
    await userPage.getByRole('button', { name: 'Booking Baru' }).click()

    await userPage.getByLabel('Ruangan').selectOption(String(room.id))
    await userPage.getByLabel('Mulai').fill(toLocalInput(start))
    await userPage.getByLabel('Selesai').fill(toLocalInput(end))
    await userPage.getByLabel('Keperluan').fill(purpose)
    await userPage.getByRole('button', { name: 'Ajukan Booking' }).click()

    const row = userPage.locator('tr').filter({ hasText: purpose })
    await expect(row).toBeVisible()
    await expect(row.getByText('Menunggu', { exact: true })).toBeVisible()

    const created = (await api.listBookings(auth.accessToken)).find((b) => b.purpose === purpose)
    if (created) await api.cancelBooking(auth.accessToken, created.id).catch(() => {})
  })

  test('collision: booking tumpang tindih ditolak dengan pesan konflik', async ({
    userPage,
  }) => {
    const auth = await api.login(SEED.user.email, SEED.user.password)
    const room = await pickActiveRoom(auth.accessToken)
    const { start } = await findFreeSlot(auth.accessToken, room.id)
    const end = new Date(start.getTime() + 2 * 60 * 60_000)
    const suffix = uniqueSuffix()
    const purpose = `E2E Conflict ${suffix}`
    await api.createBooking(auth.accessToken, {
      roomId: room.id,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      purpose,
    })

    try {
      await userPage.goto('/booking')
      await userPage.getByRole('button', { name: 'Booking Baru' }).click()

      // Overlapping window (inside the seeded one)
      const overlapStart = new Date(start.getTime() + 30 * 60_000)
      const overlapEnd = new Date(start.getTime() + 90 * 60_000)

      await userPage.getByLabel('Ruangan').selectOption(String(room.id))
      await userPage.getByLabel('Mulai').fill(toLocalInput(overlapStart))
      await userPage.getByLabel('Selesai').fill(toLocalInput(overlapEnd))
      await userPage.getByLabel('Keperluan').fill(`E2E Overlap ${suffix}`)
      await userPage.getByRole('button', { name: 'Ajukan Booking' }).click()

      await expect(userPage.getByText(/sudah digunakan|bentrok/i)).toBeVisible()
    } finally {
      const seeded = (await api.listBookings(auth.accessToken)).find((b) => b.purpose === purpose)
      if (seeded) await api.cancelBooking(auth.accessToken, seeded.id).catch(() => {})
    }
  })

  test('user membatalkan booking miliknya sendiri', async ({ userPage }) => {
    const auth = await api.login(SEED.user.email, SEED.user.password)
    const room = await pickActiveRoom(auth.accessToken)
    const { start, end } = await findFreeSlot(auth.accessToken, room.id)
    const purpose = `E2E Cancel ${uniqueSuffix()}`

    const booking = await api.createBooking(auth.accessToken, {
      roomId: room.id,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      purpose,
    })

    try {
      await userPage.goto('/booking')
      const row = userPage.locator('tr').filter({ hasText: purpose })
      await expect(row).toBeVisible()
      await row.getByRole('button', { name: 'Batalkan' }).click()
      await userPage.getByRole('button', { name: 'Batalkan Booking' }).click()
      await expect(row.getByText('Dibatalkan')).toBeVisible()
    } finally {
      await api.cancelBooking(auth.accessToken, booking.id).catch(() => {})
    }
  })
})
