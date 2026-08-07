import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

type Tone = 'gray' | 'amber' | 'emerald' | 'rose' | 'sky'

const tones: Record<Tone, string> = {
  gray: 'bg-slate-100 text-slate-700 ring-slate-300',
  amber: 'bg-amber-50 text-amber-700 ring-amber-300',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-300',
  rose: 'bg-rose-50 text-rose-700 ring-rose-300',
  sky: 'bg-sky-50 text-sky-700 ring-sky-300',
}

export function Badge({
  tone = 'gray',
  children,
  className,
}: {
  tone?: Tone
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function statusTone(status: string): Tone {
  switch (status) {
    case 'Approved':
      return 'emerald'
    case 'Pending':
      return 'amber'
    case 'Rejected':
      return 'rose'
    case 'Cancelled':
      return 'gray'
    default:
      return 'gray'
  }
}

export function statusLabel(status: string): string {
  switch (status) {
    case 'Approved':
      return 'Disetujui'
    case 'Pending':
      return 'Menunggu'
    case 'Rejected':
      return 'Ditolak'
    case 'Cancelled':
      return 'Dibatalkan'
    default:
      return status
  }
}
