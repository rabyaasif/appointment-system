import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Banknote, Calendar, CheckCircle2, Clock } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import MiniCalendar from '../../components/ui/MiniCalendar'
import PageHeader from '../../components/ui/PageHeader'
import Skeleton from '../../components/ui/Skeleton'
import StatusBadge from '../../components/ui/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { getManagedAppointments, getStats } from '../../services/manageService'
import { toKey } from '../../utils/calendar'
import { capitalize, formatDate, todayKey } from '../../utils/format'

const statusBars = {
  pending: 'bg-warning-500',
  confirmed: 'bg-success-500',
  completed: 'bg-info-500',
  cancelled: 'bg-danger-500',
}

const STATUS_ORDER = ['pending', 'confirmed', 'completed', 'cancelled']

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function shortDayLabel(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' })
}

function ManageOverview() {
  const { user } = useAuth()
  const isAdmin = user.role === 'admin'
  const firstName = user.name.replace(/^Dr\.?\s+/i, '').split(' ')[0]
  const displayName = isAdmin ? firstName : `Dr. ${firstName}`

  const today = todayKey()
  const [stats, setStats] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [month, setMonth] = useState(() => new Date())
  const [selectedDateKey, setSelectedDateKey] = useState(today)

  useEffect(() => {
    let cancelled = false

    Promise.all([getStats(), getManagedAppointments()])
      .then(([statsData, listData]) => {
        if (cancelled) return
        setStats(statsData.stats)
        setAppointments(listData.appointments)
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error.message)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const markedKeys = new Set(
    appointments.filter((a) => a.status !== 'cancelled').map((a) => a.date)
  )

  const daySchedule = appointments
    .filter((a) => a.date === selectedDateKey && a.status !== 'cancelled')
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  const handleDateSelect = (date) => {
    setSelectedDateKey(toKey(date))
    setMonth(date)
  }

  const goToToday = () => {
    const now = new Date()
    setSelectedDateKey(today)
    setMonth(now)
  }

  const cards = [
    {
      label: 'Today',
      value: stats?.today,
      icon: Calendar,
      edge: 'border-t-primary-500',
      soft: 'bg-primary-50 text-primary-600',
    },
    {
      label: 'Pending requests',
      value: stats?.pending,
      icon: Clock,
      edge: 'border-t-warning-500',
      soft: 'bg-warning-50 text-warning-600',
    },
    {
      label: 'Completed',
      value: stats?.completed,
      icon: CheckCircle2,
      edge: 'border-t-success-500',
      soft: 'bg-success-50 text-success-600',
    },
    {
      label: 'Revenue',
      value: stats ? `Rs ${stats.revenue.toLocaleString()}` : undefined,
      icon: Banknote,
      edge: 'border-t-accent-300',
      soft: 'bg-accent-100 text-accent-600',
    },
  ]

  const statusTotal = stats ? Object.values(stats.byStatus).reduce((sum, n) => sum + n, 0) : 0
  const maxWeekTotal = Math.max(1, ...(stats?.week ?? []).map((d) => d.total))
  const isTodaySelected = selectedDateKey === today

  return (
    <div>
      <PageHeader
        title={`${getGreeting()}, ${displayName}`}
        subtitle={isAdmin ? 'Clinic operations and booking pulse.' : 'Your appointments and weekly pace.'}
      >
        {stats?.totals && (
          <div className="flex flex-wrap gap-2">
            <Badge variant="primary" dot>{stats.totals.doctors} Doctors</Badge>
            <Badge variant="info" dot>{stats.totals.patients} Patients</Badge>
            <Badge variant="success" dot>{stats.totals.services} Services</Badge>
          </div>
        )}
      </PageHeader>

      {loadError && (
        <p className="mt-4 rounded-xl bg-danger-50 px-4 py-3 text-sm text-danger-600">{loadError}</p>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.label} padding="sm" className={`flex items-center gap-4 border-t-4 ${card.edge}`}>
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.soft}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xl font-extrabold leading-none text-slate-900">
                  {isLoading ? '–' : card.value ?? '–'}
                </p>
                <p className="mt-1 truncate text-xs font-semibold text-slate-500">{card.label}</p>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <Card as="section" padding="none">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-accent-200 px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {isTodaySelected ? "Today's Schedule" : `Schedule · ${formatDate(selectedDateKey)}`}
                </h2>
                <p className="text-xs text-slate-500">
                  {isLoading
                    ? 'Loading appointments...'
                    : `${daySchedule.length} active ${daySchedule.length === 1 ? 'appointment' : 'appointments'}`}
                </p>
              </div>

              <Link
                to={`/dashboard/manage-appointments?date=${selectedDateKey}`}
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 hover:underline"
              >
                Manage day
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {isLoading ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} variant="block" className="h-14" />
                ))}
              </div>
            ) : daySchedule.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-slate-500">
                {isTodaySelected
                  ? 'No appointments scheduled for today.'
                  : `No appointments scheduled for ${formatDate(selectedDateKey)}.`}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {daySchedule.slice(0, 8).map((item) => (
                  <li key={item.id} className="flex items-center gap-4 px-6 py-3.5 transition-colors hover:bg-surface-50">
                    <Avatar name={item.patient} size="sm" />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">{item.patient}</p>
                      <p className="truncate text-xs text-slate-500">
                        {item.service}
                        {isAdmin && ` · ${item.doctor}`}
                      </p>
                    </div>

                    <p className="text-sm font-semibold text-slate-700">{item.time}</p>
                    <StatusBadge status={item.status} />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card as="section">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Next 7 Days</h2>
                <p className="text-xs text-slate-500">Upcoming active bookings by day</p>
              </div>
              <span className="text-xs font-semibold text-primary-600">
                {(stats?.week ?? []).reduce((sum, d) => sum + d.total, 0)} total
              </span>
            </div>

            <div className="mt-5 grid grid-cols-7 items-end gap-2 pt-2">
              {(stats?.week ?? Array.from({ length: 7 }, (_, i) => ({ date: String(i), total: 0 }))).map(
                (day, idx) => {
                  const heightPercent = day.total > 0 ? Math.max(18, (day.total / maxWeekTotal) * 100) : 6
                  return (
                    <div key={day.date} className="flex flex-col items-center gap-2">
                      <span className="text-xs font-bold text-slate-700">
                        {isLoading ? '–' : day.total}
                      </span>
                      <div className="flex h-24 w-full items-end justify-center rounded-xl bg-surface-100 p-1.5">
                        <div
                          className={`w-full rounded-lg transition-all duration-500 ${
                            day.total > 0 ? 'gradient-primary' : 'bg-slate-200'
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-500">
                        {stats ? (idx === 0 ? 'Today' : shortDayLabel(day.date)) : '–'}
                      </span>
                    </div>
                  )
                }
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <Card as="section">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Schedule Calendar
              </p>
              {!isTodaySelected && (
                <button
                  type="button"
                  onClick={goToToday}
                  className="text-xs font-semibold text-primary-600 hover:underline"
                >
                  Back to Today
                </button>
              )}
            </div>
            <MiniCalendar
              month={month}
              onMonthChange={setMonth}
              selectedKey={selectedDateKey}
              markedKeys={markedKeys}
              onSelect={handleDateSelect}
            />
          </Card>

          <Card as="section">
            <h2 className="text-base font-bold text-slate-900">Status Breakdown</h2>
            <p className="text-xs text-slate-500">All appointments across {statusTotal} records</p>

            <ul className="mt-4 space-y-4">
              {STATUS_ORDER.map((status) => {
                const count = stats?.byStatus[status] ?? 0
                const percent = statusTotal > 0 ? Math.round((count / statusTotal) * 100) : 0
                return (
                  <li key={status}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-700">{capitalize(status)}</span>
                      <span className="text-xs font-semibold text-slate-500">
                        {isLoading ? '–' : `${count} (${percent}%)`}
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-surface-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${statusBars[status]}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          </Card>

          <Card>
            <h2 className="text-sm font-bold text-slate-900">Shortcuts</h2>
            <div className="mt-3 space-y-2">
              <Link
                to="/dashboard/manage-appointments"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-surface-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
              >
                All Appointments
                <ArrowRight className="h-4 w-4" />
              </Link>
              {isAdmin ? (
                <>
                  <Link
                    to="/dashboard/manage-services"
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-surface-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
                  >
                    Manage Services
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/dashboard/manage-doctors"
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-surface-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
                  >
                    Manage Doctors
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </>
              ) : (
                <Link
                  to="/dashboard/my-schedule"
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-surface-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
                >
                  Edit Weekly Schedule
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default ManageOverview
