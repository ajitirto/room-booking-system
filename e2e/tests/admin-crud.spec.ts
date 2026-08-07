import { expect } from '../helpers/fixtures'
import { test } from '../helpers/fixtures'
import { api, uniqueSuffix } from '../helpers/api'
import { SEED } from '../helpers/login'

test.describe('Kelola Ruangan (Admin)', () => {
  test('admin menambah ruangan baru via UI', async ({ adminPage }) => {
    const adminAuth = await api.login(SEED.admin.email, SEED.admin.password)
    const name = `Ruang E2E ${uniqueSuffix()}`

    await adminPage.goto('/admin/ruangan')
    await adminPage.getByRole('button', { name: 'Ruangan Baru' }).click()
    await adminPage.getByLabel('Nama Ruangan').fill(name)
    await adminPage.getByLabel('Kapasitas (orang)').fill('15')
    await adminPage.getByLabel('Fasilitas').fill('Proyektor, TV')
    await adminPage.getByRole('button', { name: 'Simpan' }).click()

    const row = adminPage.locator('tr').filter({ hasText: name })
    await expect(row).toBeVisible()
    await expect(row.getByText('15 orang')).toBeVisible()
    await expect(row.getByText('Aktif')).toBeVisible()

    // Cleanup
    const created = (await api.listRooms(adminAuth.accessToken)).find((r) => r.name === name)
    if (created) await api.deleteRoom(adminAuth.accessToken, created.id).catch(() => {})
  })

  test('validasi nama ruangan wajib diisi', async ({ adminPage }) => {
    await adminPage.goto('/admin/ruangan')
    await adminPage.getByRole('button', { name: 'Ruangan Baru' }).click()
    await adminPage.getByLabel('Nama Ruangan').fill('')
    await adminPage.getByRole('button', { name: 'Simpan' }).click()
    await expect(adminPage.getByText('Nama ruangan wajib diisi.')).toBeVisible()
  })
})

test.describe('Kelola Departemen (Admin)', () => {
  test('admin menambah departemen baru via UI', async ({ adminPage }) => {
    const adminAuth = await api.login(SEED.admin.email, SEED.admin.password)
    const name = `Divisi E2E ${uniqueSuffix()}`

    await adminPage.goto('/admin/departemen')
    await adminPage.getByRole('button', { name: 'Departemen Baru' }).click()
    await adminPage.getByLabel('Nama Departemen').fill(name)
    await adminPage.getByRole('button', { name: 'Simpan' }).click()

    await expect(adminPage.locator('tr').filter({ hasText: name })).toBeVisible()

    const created = (await api.listDepartments(adminAuth.accessToken)).find((d) => d.name === name)
    if (created) await api.deleteDepartment(adminAuth.accessToken, created.id).catch(() => {})
  })
})

test.describe('Kelola Pengguna (Admin)', () => {
  test('admin menambah pengguna baru via UI', async ({ adminPage }) => {
    const adminAuth = await api.login(SEED.admin.email, SEED.admin.password)
    const departments = await api.listDepartments(adminAuth.accessToken)
    const dept = departments[0]
    const suffix = uniqueSuffix()
    const email = `e2e${suffix}@example.com`
    const name = `User E2E ${suffix}`

    await adminPage.goto('/admin/users')
    await adminPage.getByRole('button', { name: 'Pengguna Baru' }).click()
    await adminPage.getByLabel('Nama Lengkap').fill(name)
    await adminPage.getByLabel('Email').fill(email)
    await adminPage.getByLabel('Password').fill('E2EPass123!')
    await adminPage.getByLabel('Role').selectOption('User')
    await adminPage.getByLabel('Departemen').selectOption({ label: dept.name })
    await adminPage.getByRole('button', { name: 'Simpan' }).click()

    await expect(adminPage.locator('tr').filter({ hasText: email })).toBeVisible()

    // Cleanup via API
    const created = (await api.listUsers(adminAuth.accessToken)).find((u) => u.email === email)
    if (created) await api.deleteUser(adminAuth.accessToken, created.id).catch(() => {})
  })
})
