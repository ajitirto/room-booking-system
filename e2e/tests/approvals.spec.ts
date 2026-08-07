import { expect } from '../helpers/fixtures'
import { test } from '../helpers/fixtures'
import { api, findFreeSlot, uniqueSuffix } from '../helpers/api'
import { SEED } from '../helpers/login'

async function pickActiveRoom(token: string) {
  const rooms = await api.listRooms(token)
  return rooms.find((r) => r.isActive) ?? rooms[0]
}

test.describe('Persetujuan Booking (Admin)', () => {
  test('admin approve booking yang diajukan user', async ({ adminPage }) => {
    const userAuth = await api.login(SEED.user.email, SEED.user.password)
    const adminAuth = await api.login(SEED.admin.email, SEED.admin.password)
    const room = await pickActiveRoom(userAuth.accessToken)
    const { start, end } = await findFreeSlot(userAuth.accessToken, room.id)
    const purpose = `E2E Approve ${uniqueSuffix()}`

    const booking = await api.createBooking(userAuth.accessToken, {
      roomId: room.id,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      purpose,
    })

    try {
      await adminPage.goto('/admin/approvals')
      const row = adminPage.locator('tr').filter({ hasText: purpose })
      await expect(row).toBeVisible()
      await row.getByRole('button', { name: 'Approve' }).click()
      // After approval the row disappears from the Pending list
      await expect(adminPage.locator('tr').filter({ hasText: purpose })).toHaveCount(0)
      const after = await api.listBookings(adminAuth.accessToken)
      const updated = after.find((b) => b.id === booking.id)
      expect(updated?.status).toBe('Approved')
    } finally {
      await api.cancelBooking(adminAuth.accessToken, booking.id).catch(() => {})
    }
  })

  test('admin menolak booking dengan alasan', async ({ adminPage }) => {
    const userAuth = await api.login(SEED.user.email, SEED.user.password)
    const adminAuth = await api.login(SEED.admin.email, SEED.admin.password)
    const room = await pickActiveRoom(userAuth.accessToken)
    const { start, end } = await findFreeSlot(userAuth.accessToken, room.id)
    const purpose = `E2E Reject ${uniqueSuffix()}`
    const reason = `Alasan E2E ${uniqueSuffix()}`

    const booking = await api.createBooking(userAuth.accessToken, {
      roomId: room.id,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      purpose,
    })

    try {
      await adminPage.goto('/admin/approvals')
      const row = adminPage.locator('tr').filter({ hasText: purpose })
      await expect(row).toBeVisible()
      await row.getByRole('button', { name: 'Tolak' }).click()
      await adminPage.getByLabel('Alasan Penolakan').fill(reason)
      await adminPage.getByRole('button', { name: 'Tolak Booking' }).click()

      await expect(adminPage.locator('tr').filter({ hasText: purpose })).toHaveCount(0)
      const after = await api.listBookings(adminAuth.accessToken)
      const updated = after.find((b) => b.id === booking.id)
      expect(updated?.status).toBe('Rejected')
      expect(updated?.rejectionReason).toBe(reason)
    } finally {
      await api.cancelBooking(adminAuth.accessToken, booking.id).catch(() => {})
    }
  })

  test('reject tanpa alasan diblokir validasi (wajib diisi)', async ({ adminPage }) => {
    const userAuth = await api.login(SEED.user.email, SEED.user.password)
    const adminAuth = await api.login(SEED.admin.email, SEED.admin.password)
    const room = await pickActiveRoom(userAuth.accessToken)
    const { start, end } = await findFreeSlot(userAuth.accessToken, room.id)
    const purpose = `E2E RejectNoReason ${uniqueSuffix()}`

    const booking = await api.createBooking(userAuth.accessToken, {
      roomId: room.id,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      purpose,
    })

    try {
      await adminPage.goto('/admin/approvals')
      const row = adminPage.locator('tr').filter({ hasText: purpose })
      await expect(row).toBeVisible()
      await row.getByRole('button', { name: 'Tolak' }).click()
      await adminPage.getByRole('button', { name: 'Tolak Booking' }).click()
      await expect(adminPage.getByText('Alasan penolakan wajib diisi.')).toBeVisible()
    } finally {
      await api.cancelBooking(adminAuth.accessToken, booking.id).catch(() => {})
    }
  })
})
