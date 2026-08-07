import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CalendarPlus, MapPin } from 'lucide-react'
import { fetchBookings, createBooking, cancelBooking } from '../../services/bookings'
import { fetchRooms } from '../../services/rooms'
import { Card, CardBody } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Field, Input, Textarea } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Alert } from '../../components/ui/Alert'
import { PageLoader } from '../../components/ui/Spinner'
import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Table, TBody, Td, Th, THead, Tr, EmptyRow } from '../../components/ui/Table'
import { formatDateTime, localInputToUtc } from '../../lib/utils'
import { useAuth } from '../auth/AuthContext'
import type { Booking } from '../../types'


const schema = z
  .object({
    roomId: z.string().min(1, 'Pilih ruangan.'),
    startTime: z.string().min(1, 'Waktu mulai wajib diisi.'),
    endTime: z.string().min(1, 'Waktu selesai wajib diisi.'),
    purpose: z.string().min(1, 'Keperluan wajib diisi.').max(500, 'Maksimal 500 karakter.'),
  })
  .refine((v) => new Date(v.endTime) > new Date(v.startTime), {
    path: ['endTime'],
    message: 'Waktu selesai harus lebih besar dari waktu mulai.',
  })

type FormValues = z.infer<typeof schema>

export function BookingsPage() {
  const { isAdmin, user } = useAuth()
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const bookingsQuery = useQuery({
    queryKey: ['bookings', statusFilter],
    queryFn: () => fetchBookings(statusFilter ? { status: statusFilter } : {}),
  })

  const roomsQuery = useQuery({ queryKey: ['rooms'], queryFn: fetchRooms })

  const createMutation = useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['calendar'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] })
      setCreateOpen(false)
      reset()
      setFormError(null)
    },
    onError: (err) => setFormError(err instanceof Error ? err.message : 'Gagal membuat booking.'),
  })

  const cancelMutation = useMutation({
    mutationFn: cancelBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['calendar'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] })
      setCancelTarget(null)
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = (values: FormValues) => {
    createMutation.mutate({
      roomId: Number(values.roomId),
      startTime: localInputToUtc(values.startTime),
      endTime: localInputToUtc(values.endTime),
      purpose: values.purpose,
    })
  }

  if (bookingsQuery.isLoading) return <PageLoader />

  return (
    <div>
      <PageHeader
        title="Booking Saya"
        description="Kelola pengajuan pemesanan ruangan Anda."
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <CalendarPlus className="size-4" />
            Booking Baru
          </Button>
        }
      />

      <Card>
        <CardBody>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="w-48">
              <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">Semua Status</option>
                <option value="Pending">Menunggu</option>
                <option value="Approved">Disetujui</option>
                <option value="Rejected">Ditolak</option>
                <option value="Cancelled">Dibatalkan</option>
              </Select>
            </div>
          </div>

          <Table>
            <THead>
              <Th>Keperluan</Th>
              <Th>Ruangan</Th>
              <Th>Waktu</Th>
              <Th>Status</Th>
              <Th className="text-right">Aksi</Th>
            </THead>
            <TBody>
              {bookingsQuery.data?.length === 0 && (
                <EmptyRow colSpan={5} message="Belum ada booking." />
              )}
              {bookingsQuery.data?.map((b) => (
                <Tr key={b.id}>
                  <Td className="max-w-56">
                    <p className="font-medium text-slate-900">{b.purpose}</p>
                    <p className="text-xs text-slate-400">#{b.id}</p>
                  </Td>
                  <Td>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5 text-slate-400" />
                      {b.roomName}
                    </span>
                  </Td>
                  <Td className="text-xs">{formatDateTime(b.startTime)} – {formatDateTime(b.endTime)}</Td>
                  <Td>
                    <StatusBadge status={b.status} />
                    {b.rejectionReason && (
                      <p className="mt-1 max-w-48 text-xs text-rose-600">{b.rejectionReason}</p>
                    )}
                  </Td>
                  <Td className="text-right">
                    {(b.status === 'Pending' || b.status === 'Approved') &&
                      (isAdmin || b.userId === user?.id) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => setCancelTarget(b)}
                        >
                          Batalkan
                        </Button>
                      )}
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </CardBody>
      </Card>

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Booking Baru">
        {formError && (
          <Alert tone="error" className="mb-4">
            {formError}
          </Alert>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Ruangan" error={errors.roomId?.message}>
            <Select {...register('roomId')} defaultValue="">
              <option value="" disabled>
                Pilih ruangan
              </option>
              {roomsQuery.data?.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} (kap. {r.capacity})
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Mulai" error={errors.startTime?.message}>
              <Input type="datetime-local" {...register('startTime')} />
            </Field>
            <Field label="Selesai" error={errors.endTime?.message}>
              <Input type="datetime-local" {...register('endTime')} />
            </Field>
          </div>

          <Field label="Keperluan" error={errors.purpose?.message}>
            <Textarea rows={3} placeholder="Contoh: Rapat sprint mingguan" {...register('purpose')} />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Ajukan Booking
            </Button>
          </div>
        </form>
      </Modal>

      {/* Cancel confirm */}
      <ConfirmDialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelTarget && cancelMutation.mutate(cancelTarget.id)}
        title="Batalkan Booking"
        message={`Yakin ingin membatalkan booking "${cancelTarget?.purpose}" untuk ${cancelTarget?.roomName}?`}
        confirmLabel="Batalkan Booking"
        loading={cancelMutation.isPending}
      />
    </div>
  )
}
