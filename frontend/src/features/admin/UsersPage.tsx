import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus } from 'lucide-react'
import { fetchUsers, createUser, updateUser, deleteUser } from '../../services/users'
import { fetchDepartments } from '../../services/departments'
import { Card, CardBody } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Alert } from '../../components/ui/Alert'
import { PageLoader } from '../../components/ui/Spinner'
import { PageHeader } from '../../components/common/PageHeader'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Table, TBody, Td, Th, THead, Tr, EmptyRow } from '../../components/ui/Table'
import { Badge } from '../../components/ui/Badge'
import type { User } from '../../types'

const schema = z
  .object({
    name: z.string().min(1, 'Nama wajib diisi.'),
    email: z.string().min(1, 'Email wajib diisi.').email('Format email tidak valid.'),
    password: z.string().optional(),
    role: z.enum(['Admin', 'User']),
    departmentId: z.string().min(1, 'Pilih departemen.'),
    isActive: z.boolean(),
  })
  .refine((v) => v.password === undefined || v.password === '' || v.password.length >= 6, {
    path: ['password'],
    message: 'Password minimal 6 karakter.',
  })

type FormValues = z.infer<typeof schema>

export function UsersPage() {
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const { data, isLoading } = useQuery({ queryKey: ['users'], queryFn: fetchUsers })
  const departmentsQuery = useQuery({ queryKey: ['departments'], queryFn: fetchDepartments })

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) => {
      if (editing) {
        return updateUser(editing.id, {
          name: values.name,
          email: values.email,
          role: values.role,
          departmentId: Number(values.departmentId),
          isActive: values.isActive,
          ...(values.password ? { password: values.password } : {}),
        })
      }
      return createUser({
        name: values.name,
        email: values.email,
        password: values.password ?? '',
        role: values.role,
        departmentId: Number(values.departmentId),
        isActive: values.isActive,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setModalOpen(false)
      setEditing(null)
      reset()
      setFormError(null)
    },
    onError: (err) => setFormError(err instanceof Error ? err.message : 'Gagal menyimpan.'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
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
    reset({ name: '', email: '', password: '', role: 'User', departmentId: '', isActive: true })
    setFormError(null)
    setModalOpen(true)
  }

  const openEdit = (user: User) => {
    setEditing(user)
    reset({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      departmentId: String(user.departmentId),
      isActive: user.isActive,
    })
    setFormError(null)
    setModalOpen(true)
  }

  const onSubmit = (values: FormValues) => saveMutation.mutate(values)

  if (isLoading) return <PageLoader />

  return (
    <div>
      <PageHeader
        title="Kelola Pengguna"
        description="Tambah, ubah, atau nonaktifkan akun pengguna."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            Pengguna Baru
          </Button>
        }
      />

      <Card>
        <CardBody>
          <Table>
            <THead>
              <Th>Nama</Th>
              <Th>Email</Th>
              <Th>Departemen</Th>
              <Th>Role</Th>
              <Th>Status</Th>
              <Th className="text-right">Aksi</Th>
            </THead>
            <TBody>
              {data?.length === 0 && <EmptyRow colSpan={6} message="Belum ada pengguna." />}
              {data?.map((u) => (
                <Tr key={u.id}>
                  <Td className="font-medium text-slate-900">{u.name}</Td>
                  <Td>{u.email}</Td>
                  <Td>{u.departmentName}</Td>
                  <Td>
                    {u.role === 'Admin' ? (
                      <Badge tone="sky">Admin</Badge>
                    ) : (
                      <Badge tone="gray">User</Badge>
                    )}
                  </Td>
                  <Td>
                    {u.isActive ? (
                      <Badge tone="emerald">Aktif</Badge>
                    ) : (
                      <Badge tone="rose">Nonaktif</Badge>
                    )}
                  </Td>
                  <Td className="text-right">
                    <div className="inline-flex gap-2">
                      <Button variant="secondary" size="sm" onClick={() => openEdit(u)}>
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeleteTarget(u)}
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
        title={editing ? `Edit Pengguna: ${editing.name}` : 'Pengguna Baru'}
      >
        {formError && (
          <Alert tone="error" className="mb-4">
            {formError}
          </Alert>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Nama Lengkap" error={errors.name?.message}>
            <Input placeholder="Nama karyawan" {...register('name')} />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <Input type="email" placeholder="nama@perusahaan.com" {...register('email')} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Role" error={errors.role?.message}>
              <Select {...register('role')}>
                <option value="User">User</option>
                <option value="Admin">Admin</option>
              </Select>
            </Field>
            <Field label="Departemen" error={errors.departmentId?.message}>
              <Select {...register('departmentId')}>
                <option value={0} disabled>
                  Pilih departemen
                </option>
                {departmentsQuery.data?.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field
            label={editing ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password'}
            error={errors.password?.message}
            hint="Minimal 6 karakter."
          >
            <Input type="password" autoComplete="new-password" {...register('password')} />
          </Field>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              className="size-4 rounded border-slate-300 text-brand-600"
              {...register('isActive')}
            />
            Akun aktif
          </label>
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
        title="Hapus Pengguna"
        message={`Yakin ingin menghapus pengguna "${deleteTarget?.name}"?`}
        loading={deleteMutation.isPending}
      />
    </div>
  )
}
