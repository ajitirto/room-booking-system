import { useState } from 'react'
import { FileSpreadsheet, FileText } from 'lucide-react'
import { Card, CardBody } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Input'
import { Alert } from '../../components/ui/Alert'
import { PageHeader } from '../../components/common/PageHeader'
import { downloadReport } from '../../services/reports'

export function ReportsPage() {
  const [from, setFrom] = useState(() => {
    const d = new Date()
    d.setDate(1)
    return d.toISOString().slice(0, 10)
  })
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10))
  const [loading, setLoading] = useState<'excel' | 'pdf' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleDownload = async (format: 'excel' | 'pdf') => {
    if (!from || !to) {
      setError('Periode tanggal wajib diisi.')
      return
    }
    setError(null)
    setLoading(format)
    try {
      await downloadReport(format, from, to)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunduh laporan.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Laporan"
        description="Unduh rekap data booking dalam format Excel atau PDF."
      />

      <div className="max-w-xl">
        <Card>
          <CardBody>
            {error && (
              <Alert tone="error" className="mb-4">
                {error}
              </Alert>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Dari Tanggal">
                <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              </Field>
              <Field label="Sampai Tanggal">
                <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
              </Field>
            </div>
            <div className="mt-5 flex gap-3">
              <Button
                variant="success"
                onClick={() => handleDownload('excel')}
                loading={loading === 'excel'}
              >
                {loading !== 'excel' && <FileSpreadsheet className="size-4" />}
                Unduh Excel (.xlsx)
              </Button>
              <Button
                variant="danger"
                onClick={() => handleDownload('pdf')}
                loading={loading === 'pdf'}
              >
                {loading !== 'pdf' && <FileText className="size-4" />}
                Unduh PDF
              </Button>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Laporan mencakup seluruh booking pada periode yang dipilih.
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
