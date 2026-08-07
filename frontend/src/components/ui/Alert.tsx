import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

type Tone = 'error' | 'success' | 'info'

const config: Record<Tone, { icon: ReactNode; cls: string }> = {
  error: {
    icon: <AlertCircle className="size-4" />,
    cls: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  success: {
    icon: <CheckCircle2 className="size-4" />,
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  info: {
    icon: <Info className="size-4" />,
    cls: 'border-sky-200 bg-sky-50 text-sky-700',
  },
}

export function Alert({
  tone = 'info',
  children,
  className,
}: {
  tone?: Tone
  children: ReactNode
  className?: string
}) {
  const c = config[tone]
  return (
    <div
      role="alert"
      className={cn('flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm', c.cls, className)}
    >
      <span className="mt-0.5 shrink-0">{c.icon}</span>
      <div>{children}</div>
    </div>
  )
}
