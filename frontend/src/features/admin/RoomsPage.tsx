import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus } from 'lucide-react'
import { fetchRooms, createRoom, updateRoom, deleteRoom } from '../../services/rooms'
import { Card, CardBody } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Alert } from '../../components/ui/Alert'
import { PageLoader } from '../../components/ui/Spinner'
import { PageHeader } from '../../components/common/PageHeader'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Table, TBody, Td, Th, THead, Tr, EmptyRow } from '../../components/ui/Table'
import { Badge } from '../../components/ui/Badge'
import type { Room } from '../../types'

const schema = z.object({
  name: z.string().min(1, 'Nama ruangan wajib diisi.').max(100),
  capacity: z
    .string()
    .min(1, 'Kapasitas wajib diisi.')
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) >= 1, 'Kapasitas harus angka minimal 1.'),
  facilities: z.string().optional(),
  isActive: z.boolean(),
})

type FormValues = z.infer<typeof schema>

export function RoomsPage() {
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Room | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const { data, isLoading } = useQuery({ queryKey: ['rooms'], queryFn: fetchRooms })

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) => {
      const payload = {
        name: values.name,
        capacity: Number(values.capacity),
        facilities: values.facilities
          ? values.facilities.split(',').map((f) => f.trim()).filter(Boolean)
          : [],
        isActive: values.isActive,
      }
      return editing ? updateRoom(editing.id, payload) : createRoom(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      setModalOpen(false)
      setEditing(null)
      reset()
      setFormError(null)
    },
    onError: (err) => setFormError(err instanceof Error ? err.message : 'Gagal menyimpan.'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteRoom,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      setDeleteTarget(null)
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const openCreate = () => {
    setEditing(null)
    reset({ name: '', capacity: '10', facilities: '', isActive: true })
    setFormError(null)
    setModalOpen(true)
  }

  const openEdit = (room: Room) => {
    setEditing(room)
    reset({
      name: room.name,
      capacity: String(room.capacity),
      facilities: room.facilities.join(', '),
      isActive: room.isActive,
    })
    setFormError(null)
    setModalOpen(true)
  }

  const onSubmit = (values: FormValues) => saveMutation.mutate(values)

  if (isLoading) return <PageLoader />

  return (
    <div>
      <PageHeader
        title="Kelola Ruangan"
        description="Tambah, ubah, atau nonaktifkan ruangan."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            Ruangan Baru
          </Button>
        }
      />

      <Card>
        <CardBody>
          <Table>
            <THead>
              <Th>Nama</Th>
              <Th>Kapasitas</Th>
              <Th>Fasilitas</Th>
              <Th>Status</Th>
              <Th className="text-right">Aksi</Th>
            </THead>
            <TBody>
              {data?.length === 0 && <EmptyRow colSpan={5} message="Belum ada ruangan." />}
              {data?.map((r) => (
                <Tr key={r.id}>
                  <Td className="font-medium text-slate-900">{r.name}</Td>
                  <Td>{r.capacity} orang</Td>
                  <Td className="max-w-64">
                    <div className="flex flex-wrap gap-1">
                      {r.facilities.map((f) => (
                        <Badge key={f} tone="sky">
                          {f}
                        </Badge>
                      ))}
                    </div>
                  </Td>
                  <Td>
                    {r.isActive ? (
                      <Badge tone="emerald">Aktif</Badge>
                    ) : (
                      <Badge tone="gray">Nonaktif</Badge>
                    )}
                  </Td>
                  <Td className="text-right">
                    <div className="inline-flex gap-2">
                      <Button variant="secondary" size="sm" onClick={() => openEdit(r)}>
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeleteTarget(r)}
                      >
                        Hapus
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Ruangan: ${editing.name}` : 'Ruangan Baru'}
      >
        {formError && (
          <Alert tone="error" className="mb-4">
            {formError}
          </Alert>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Nama Ruangan" error={errors.name?.message}>
            <Input placeholder="Contoh: Meeting Room C" {...register('name')} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Kapasitas (orang)" error={errors.capacity?.message}>
              <Input type="number" min={1} {...register('capacity')} />
            </Field>
            <Field label="Status">
              <label className="flex h-10 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 rounded border-slate-300 text-brand-600"
                  {...register('isActive')}
                />
                Ruangan aktif
              </label>
            </Field>
          </div>
          <Field
            label="Fasilitas"
            hint="Pisahkan dengan koma. Contoh: Proyektor, TV, Whiteboard"
            error={errors.facilities?.message}
          >
            <Input placeholder="Proyektor, TV, Whiteboard" {...register('facilities')} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Simpan
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Hapus Ruangan"
        message={`Yakin ingin menghapus ruangan "${deleteTarget?.name}"? Ruangan akan diarsipkan (soft delete).`}
        loading={deleteMutation.isPending}
      />
    </div>
  )
}
