import { useQuery } from '@tanstack/react-query'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  CalendarCheck2,
  CalendarClock,
  CalendarX2,
  ClipboardList,
  Percent,
} from 'lucide-react'
import { fetchDashboardSummary } from '../../services/dashboard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { PageLoader } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { PageHeader } from '../../components/common/PageHeader'

const STATUS_COLORS: Record<string, string> = {
  Approved: '#059669',
  Pending: '#d97706',
  Rejected: '#e11d48',
  Cancelled: '#64748b',
}

export function DashboardPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: fetchDashboardSummary,
  })

  if (isLoading) return <PageLoader />
  if (isError || !data) {
    return (
      <div className="p-4">
        <Alert tone="error">{error instanceof Error ? error.message : 'Gagal memuat data.'}</Alert>
      </div>
    )
  }

  const stats = [
    {
      label: 'Total Booking',
      value: data.totalBookings,
      icon: ClipboardList,
      cls: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Disetujui',
      value: data.approvedBookings,
      icon: CalendarCheck2,
      cls: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Menunggu',
      value: data.pendingBookings,
      icon: CalendarClock,
      cls: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Ditolak / Dibatalkan',
      value: data.rejectedBookings + data.cancelledBookings,
      icon: CalendarX2,
      cls: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Tingkat Hunian',
      value: `${data.occupancyRate}%`,
      icon: Percent,
      cls: 'bg-sky-50 text-sky-600',
    },
  ]

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Ringkasan aktivitas booking bulan ini."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardBody className="flex items-center gap-3">
              <span className={`rounded-xl p-2.5 ${s.cls}`}>
                <s.icon className="size-5" />
              </span>
              <div>
                <p className="text-2xl font-bold text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Status Booking" subtitle="Distribusi booking berdasarkan status." />
          <CardBody className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.bookingStatsByStatus}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={50}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {data.bookingStatsByStatus.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status] ?? '#64748b'}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend formatter={(v: string) => statusLabel(v)} />
              </PieChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Okupansi Ruangan" subtitle="Jumlah booking per ruangan." />
          <CardBody className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.roomOccupancy} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="roomName" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="totalBookings" name="Booking" fill="#254be5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      <div className="mt-6">
        <Card>
          <CardHeader title="Penggunaan per Departemen" subtitle="Total booking yang diajukan tiap departemen." />
          <CardBody className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.departmentUsage} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="departmentName" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="totalBookings" name="Booking" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

function statusLabel(status: string): string {
  const map: Record<string, string> = {
    Approved: 'Disetujui',
    Pending: 'Menunggu',
    Rejected: 'Ditolak',
    Cancelled: 'Dibatalkan',
  }
  return map[status] ?? status
}
