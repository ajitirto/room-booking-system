import { API_URL, tokenStorage } from './api'

export function downloadReport(format: 'excel' | 'pdf', from: string, to: string) {
  const params = new URLSearchParams({ from, to })
  const url = `${API_URL}/reports/export/${format}?${params}`
  const token = tokenStorage.get()
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined

  return fetch(url, { headers })
    .then(async (res) => {
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        throw new Error(body?.message ?? 'Gagal mengunduh laporan.')
      }
      return res.blob()
    })
    .then((blob) => {
      const link = document.createElement('a')
      const ext = format === 'excel' ? 'xlsx' : 'pdf'
      link.href = URL.createObjectURL(blob)
      link.download = `laporan-booking-${from}-sampai-${to}.${ext}`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(link.href)
    })
}
