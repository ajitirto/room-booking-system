import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import idLocale from '@fullcalendar/core/locales/id'
import { fetchCalendar } from '../../services/bookings'
import { fetchRooms } from '../../services/rooms'
import { Card, CardBody } from '../../components/ui/Card'
import { PageLoader } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { PageHeader } from '../../components/common/PageHeader'
import { Select } from '../../components/ui/Select'
import type { Booking } from '../../types'

const STATUS_COLORS: Record<string, string> = {
  Approved: '#059669',
  Pending: '#d97706',
  Rejected: '#cbd5e1',
  Cancelled: '#94a3b8',
}

function toEventInput(booking: Booking) {
  return {
    id: String(booking.id),
    title: `${booking.roomName} — ${booking.purpose}`,
    start: booking.startTime,
    end: booking.endTime,
    backgroundColor: STATUS_COLORS[booking.status],
    borderColor: STATUS_COLORS[booking.status],
    extendedProps: { booking },
  }
}

export function CalendarPage() {
  const [range, setRange] = useState<{ start: string; end: string }>(() => {
    const start = new Date()
    start.setDate(1)
    const end = new Date(start)
    end.setMonth(end.getMonth() + 1)
    return { start: start.toISOString(), end: end.toISOString() }
  })
  const [roomId, setRoomId] = useState<string>('')

  const roomsQuery = useQuery({ queryKey: ['rooms'], queryFn: fetchRooms })

  const calendarQuery = useQuery({
    queryKey: ['calendar', range.start, range.end, roomId],
    queryFn: () =>
      fetchCalendar({
        start: range.start,
        end: range.end,
        roomId: roomId ? Number(roomId) : undefined,
      }),
  })

  const events = useMemo(
    () => (calendarQuery.data ?? []).map(toEventInput),
    [calendarQuery.data],
  )

  if (calendarQuery.isLoading) return <PageLoader />

  return (
    <div>
      <PageHeader
        title="Kalender Ruangan"
        description="Lihat jadwal penggunaan ruangan per hari dan minggu."
        action={
          <div className="w-56">
            <Select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
              <option value="">Semua Ruangan</option>
              {roomsQuery.data?.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </Select>
          </div>
        }
      />

      {calendarQuery.isError && (
        <Alert tone="error" className="mb-4">
          Gagal memuat kalender.
        </Alert>
      )}

      <div className="mb-4 flex flex-wrap gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-emerald-600" /> Disetujui
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-amber-600" /> Menunggu
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-rose-600" /> Ditolak
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-slate-400" /> Dibatalkan
        </span>
      </div>

      <Card>
        <CardBody className="px-2 py-3 sm:px-4">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            locale={idLocale}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            height="auto"
            events={events}
            datesSet={(info) => {
              if (
                info.startStr !== range.start.slice(0, 10) ||
                info.endStr !== range.end.slice(0, 10)
              ) {
                setRange({ start: info.startStr, end: info.endStr })
              }
            }}
            eventClick={(info) => {
              const booking = info.event.extendedProps.booking as Booking | undefined
              if (booking) {
                alert(
                  `${booking.purpose}\n${booking.roomName}\n${new Date(booking.startTime).toLocaleString('id-ID')} – ${new Date(booking.endTime).toLocaleString('id-ID')}\nOleh: ${booking.userName} (${booking.departmentName})`,
                )
              }
            }}
            slotMinTime="07:00:00"
            slotMaxTime="21:00:00"
            businessHours={{ daysOfWeek: [1, 2, 3, 4, 5], startTime: '08:00', endTime: '18:00' }}
            selectable={false}
          />
        </CardBody>
      </Card>
    </div>
  )
}
