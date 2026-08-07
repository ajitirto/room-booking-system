import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus } from 'lucide-react'
import {
  fetchDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../../services/departments'
import { Card, CardBody } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Alert } from '../../components/ui/Alert'
import { PageLoader } from '../../components/ui/Spinner'
import { PageHeader } from '../../components/common/PageHeader'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Table, TBody, Td, Th, THead, Tr, EmptyRow } from '../../components/ui/Table'
import type { Department } from '../../types'

const schema = z.object({
  name: z.string().min(1, 'Nama departemen wajib diisi.').max(100),
})

type FormValues = z.infer<typeof schema>

export function DepartmentsPage() {
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Department | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const { data, isLoading } = useQuery({ queryKey: ['departments'], queryFn: fetchDepartments })

  const saveMutation = useMutation({
    mutationFn: (name: string) =>
      editing ? updateDepartment(editing.id, name) : createDepartment(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
      setModalOpen(false)
      setEditing(null)
      reset()
      setFormError(null)
    },
    onError: (err) => setFormError(err instanceof Error ? err.message : 'Gagal menyimpan.'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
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
    reset({ name: '' })
    setFormError(null)
    setModalOpen(true)
  }

  const openEdit = (d: Department) => {
    setEditing(d)
    reset({ name: d.name })
    setFormError(null)
    setModalOpen(true)
  }

  const onSubmit = (values: FormValues) => saveMutation.mutate(values.name)

  if (isLoading) return <PageLoader />

  return (
    <div>
      <PageHeader
        title="Kelola Departemen"
        description="Tambah, ubah, atau hapus departemen perusahaan."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            Departemen Baru
          </Button>
        }
      />

      <Card>
        <CardBody>
          <Table>
            <THead>
              <Th>Nama</Th>
              <Th className="text-right">Aksi</Th>
            </THead>
            <TBody>
              {data?.length === 0 && <EmptyRow colSpan={2} message="Belum ada departemen." />}
              {data?.map((d) => (
                <Tr key={d.id}>
                  <Td className="font-medium text-slate-900">{d.name}</Td>
                  <Td className="text-right">
                    <div className="inline-flex gap-2">
                      <Button variant="secondary" size="sm" onClick={() => openEdit(d)}>
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeleteTarget(d)}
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
        title={editing ? `Edit Departemen: ${editing.name}` : 'Departemen Baru'}
      >
        {formError && (
          <Alert tone="error" className="mb-4">
            {formError}
          </Alert>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Nama Departemen" error={errors.name?.message}>
            <Input placeholder="Contoh: Marketing" {...register('name')} />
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
        title="Hapus Departemen"
        message={`Yakin ingin menghapus departemen "${deleteTarget?.name}"?`}
        loading={deleteMutation.isPending}
      />
    </div>
  )
}
