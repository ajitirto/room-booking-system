import { expect } from '../helpers/fixtures'
import { test } from '../helpers/fixtures'
import { readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test.describe('Laporan (Admin)', () => {
  test('unduh laporan Excel (.xlsx)', async ({ adminPage }, testInfo) => {
    const downloadPath = join(tmpdir(), `e2e-excel-${Date.now()}.xlsx`)
    await adminPage.goto('/admin/laporan')
    await expect(adminPage.getByRole('heading', { name: 'Laporan' })).toBeVisible()

    const downloadPromise = adminPage.waitForEvent('download')
    await adminPage.getByRole('button', { name: 'Unduh Excel (.xlsx)' }).click()
    const download = await downloadPromise
    await download.saveAs(downloadPath)

    expect(download.suggestedFilename()).toMatch(/\.xlsx$/)
    expect(existsSync(downloadPath)).toBeTruthy()
    // XLSX is a ZIP archive; magic bytes are "PK"
    const head = readFileSync(downloadPath).subarray(0, 2).toString()
    expect(head).toBe('PK')
    // Non-empty
    expect(readFileSync(downloadPath).length).toBeGreaterThan(100)
  })

  test('unduh laporan PDF', async ({ adminPage }) => {
    const downloadPath = join(tmpdir(), `e2e-pdf-${Date.now()}.pdf`)
    await adminPage.goto('/admin/laporan')

    const downloadPromise = adminPage.waitForEvent('download')
    await adminPage.getByRole('button', { name: 'Unduh PDF' }).click()
    const download = await downloadPromise
    await download.saveAs(downloadPath)

    expect(download.suggestedFilename()).toMatch(/\.pdf$/)
    expect(existsSync(downloadPath)).toBeTruthy()
    // PDF magic: "%PDF"
    const head = readFileSync(downloadPath).subarray(0, 4).toString()
    expect(head).toBe('%PDF')
  })
})
