import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check, X } from 'lucide-react'
import { fetchBookings, updateBookingStatus } from '../../services/bookings'
import { Card, CardBody } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Field, Textarea } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Alert } from '../../components/ui/Alert'
import { PageLoader } from '../../components/ui/Spinner'
import { PageHeader } from '../../components/common/PageHeader'
import { Table, TBody, Td, Th, THead, Tr, EmptyRow } from '../../components/ui/Table'
import { formatDateTime } from '../../lib/utils'
import type { Booking } from '../../types'

const rejectSchema = z.object({
  reason: z.string().min(1, 'Alasan penolakan wajib diisi.').max(300, 'Maksimal 300 karakter.'),
})

type RejectValues = z.infer<typeof rejectSchema>

export function ApprovalsPage() {
  const queryClient = useQueryClient()
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['bookings', 'Pending'],
    queryFn: () => fetchBookings({ status: 'Pending' }),
  })

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      status,
      reason,
    }: {
      id: number
      status: 'Approved' | 'Rejected'
      reason?: string
    }) => updateBookingStatus(id, status, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['calendar'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] })
      setRejectTarget(null)
      reset()
      setActionError(null)
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : 'Gagal memproses.'),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RejectValues>({ resolver: zodResolver(rejectSchema) })

  const onReject = (values: RejectValues) => {
    if (rejectTarget) {
      statusMutation.mutate({
        id: rejectTarget.id,
        status: 'Rejected',
        reason: values.reason,
      })
    }
  }

  if (isLoading) return <PageLoader />

  return (
    <div>
      <PageHeader
        title="Persetujuan Booking"
        description="Approve atau tolak pengajuan booking dari karyawan."
      />

      {actionError && (
        <Alert tone="error" className="mb-4">
          {actionError}
        </Alert>
      )}

      <Card>
        <CardBody>
          <Table>
            <THead>
              <Th>Keperluan</Th>
              <Th>Pemohon</Th>
              <Th>Ruangan</Th>
              <Th>Waktu</Th>
              <Th className="text-right">Aksi</Th>
            </THead>
            <TBody>
              {data?.length === 0 && (
                <EmptyRow colSpan={5} message="Tidak ada pengajuan yang menunggu." />
              )}
              {data?.map((b) => (
                <Tr key={b.id}>
                  <Td className="max-w-52">
                    <p className="font-medium text-slate-900">{b.purpose}</p>
                    <p className="text-xs text-slate-400">#{b.id}</p>
                  </Td>
                  <Td>
                    <p className="text-sm">{b.userName}</p>
                    <p className="text-xs text-slate-400">{b.departmentName}</p>
                  </Td>
                  <Td>{b.roomName}</Td>
                  <Td className="text-xs">
                    {formatDateTime(b.startTime)} – {formatDateTime(b.endTime)}
                  </Td>
                  <Td className="text-right">
                    <div className="inline-flex gap-2">
                      <Button
                        variant="success"
                        size="sm"
                        loading={statusMutation.isPending && statusMutation.variables?.id === b.id && statusMutation.variables.status === 'Approved'}
                        onClick={() =>
                          statusMutation.mutate({ id: b.id, status: 'Approved' })
                        }
                      >
                        <Check className="size-4" />
                        Approve
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setRejectTarget(b)}
                      >
                        <X className="size-4" />
                        Tolak
                      </Button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </CardBody>
      </Card>

      <Modal
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title={`Tolak Booking #${rejectTarget?.id}`}
      >
        <form onSubmit={handleSubmit(onReject)} className="space-y-4" noValidate>
          <Field label="Alasan Penolakan" error={errors.reason?.message}>
            <Textarea
              rows={3}
              placeholder="Jelaskan alasan penolakan (wajib)."
              {...register('reason')}
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setRejectTarget(null)}>
              Batal
            </Button>
            <Button type="submit" variant="danger" loading={isSubmitting}>
              Tolak Booking
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
