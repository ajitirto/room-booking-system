import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useLocation, useNavigate } from 'react-router-dom'
import { Building2, KeyRound, LogIn } from 'lucide-react'
import { useAuth } from './AuthContext'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Input'

const schema = z.object({
  email: z.string().min(1, 'Email wajib diisi.').email('Format email tidak valid.'),
  password: z.string().min(1, 'Password wajib diisi.'),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormValues) => {
    setError(null)
    try {
      await login(values.email, values.password)
      const from = (location.state as { from?: string } | null)?.from ?? '/'
      navigate(from, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal.')
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center justify-center rounded-2xl bg-white/10 p-3 ring-1 ring-white/20">
            <Building2 className="size-8 text-white" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-white">Room Booking System</h1>
          <p className="mt-1 text-sm text-brand-200">
            Sistem pemesanan ruangan internal perusahaan
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-xl">
          <h2 className="text-lg font-semibold text-slate-900">Masuk</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Gunakan akun yang diberikan oleh administrator.
          </p>

          {error && (
            <Alert tone="error" className="mt-4">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
            <Field label="Email" error={errors.email?.message}>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type="email"
                  autoComplete="email"
                  placeholder="nama@perusahaan.com"
                  className="pl-9"
                  {...register('email')}
                />
              </div>
            </Field>

            <Field label="Password" error={errors.password?.message}>
              <Input
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register('password')}
              />
            </Field>

            <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
              {!isSubmitting && <LogIn className="size-4" />}
              Masuk
            </Button>
          </form>

          <div className="mt-5 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            <p className="font-medium text-slate-600">Akun demo:</p>
            <p>Admin: admin@example.com / Admin123!</p>
            <p>User: user1@example.com / User123!</p>
          </div>
        </div>
      </div>
    </div>
  )
}
