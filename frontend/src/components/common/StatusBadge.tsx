import { Badge, statusLabel, statusTone } from '../ui/Badge'
import type { BookingStatus } from '../../types'

export function StatusBadge({ status }: { status: BookingStatus | string }) {
  return <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>
}
