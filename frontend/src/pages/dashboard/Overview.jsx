import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, CalendarPlus, CheckCircle2, Clock, Stethoscope } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import MiniCalendar from '../../components/ui/MiniCalendar'
import PageHeader from '../../components/ui/PageHeader'
import Skeleton from '../../components/ui/Skeleton'
import StatusBadge from '../../components/ui/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { getMyAppointments } from '../../services/appointmentService'
import { toKey } from '../../utils/calendar'
import { formatDate, todayKey } from '../../utils/format'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function Overview() {
  const { user } = useAuth()
  const firstName = user.name.split(' ')[0]

  const [appointments, setAppointments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [month, setMonth] = useState(() => new Date())
  const [selectedDateKey, setSelectedDateKey] = useState('')

  useEffect(() => {
    let cancelled = false

    getMyAppointments()
      .then((data) => {
        if (!cancelled) setAppointments(data.appointments)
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

  const today = todayKey()
  const upcoming = appointments
    .filter((a) => (a.status === 'pending' || a.status === 'confirmed') && a.date >= today)
    .reverse()
  const next = upcoming[0]

  const markedKeys = new Set(
    appointments.filter((a) => a.status !== 'cancelled').map((a) => a.date)
  )

  const handleDateSelect = (date) => {
    const key = toKey(date)
    setSelectedDateKey((prev) => (prev === key ? '' : key))
    setMonth(date)
  }

  const displayedAppointments = selectedDateKey
    ? appointments.filter((a) => a.date === selectedDateKey)
    : upcoming.slice(0, 5)

  const stats = [
    {
      label: 'Upcoming',
      value: upcoming.length,
      icon: Calendar,
      soft: 'bg-primary-50 text-primary-600',
    },
    {
      label: 'Completed',
      value: appointments.filter((a) => a.status === 'completed').length,
      icon: CheckCircle2,
      soft: 'bg-success-50 text-success-600',
    },
    {
      label: 'Pending',
      value: appointments.filter((a) => a.status === 'pending').length,
      icon: Clock,
      soft: 'bg-warning-50 text-warning-600',
    },
  ]

  return (
    <div>
      <PageHeader
        title={`${getGreeting()}, ${firstName}`}
        subtitle={
          isLoading
            ? 'Loading your appointment summary...'
            : upcoming.length > 0
              ? `You have ${upcoming.length} upcoming ${upcoming.length === 1 ? 'appointment' : 'appointments'}.`
              : 'Ready to schedule your next clinic visit?'
        }
      >
        <div className="flex flex-wrap gap-2.5">
          <Button as={Link} to="/dashboard/services" variant="secondary" size="sm">
            <Stethoscope className="h-4 w-4" />
            Browse Services
          </Button>
          <Button as={Link} to="/dashboard/book" size="sm">
            <CalendarPlus className="h-4 w-4" />
            Book Appointment
          </Button>
        </div>
      </PageHeader>

      <div className="mt-5 grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <Card key={stat.label} padding="sm" interactive className="flex items-center gap-3.5">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.soft}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold leading-none text-slate-900">
                      {isLoading ? '–' : stat.value}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">{stat.label}</p>
                  </div>
                </Card>
              )
            })}
          </div>

          <Card as="section" padding="none">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-accent-200 px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {selectedDateKey ? `Visits on ${formatDate(selectedDateKey)}` : 'Upcoming Schedule'}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedDateKey
                    ? 'Click the date again or reset to view all upcoming visits'
                    : 'Your next pending and confirmed visits'}
                </p>
              </div>
              {selectedDateKey ? (
                <button
                  type="button"
                  onClick={() => setSelectedDateKey('')}
                  className="text-sm font-semibold text-primary-600 hover:text-primary-700 hover:underline"
                >
                  Show upcoming
                </button>
              ) : (
                <Link
                  to="/dashboard/appointments"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 hover:underline"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>

            {isLoading ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} variant="block" className="h-16" />
                ))}
              </div>
            ) : loadError ? (
              <p className="px-6 py-8 text-center text-sm text-danger-600">{loadError}</p>
            ) : displayedAppointments.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm text-slate-500">
                  {selectedDateKey ? 'No appointments on this date.' : 'No upcoming appointments booked yet.'}
                </p>
                <Button as={Link} to="/dashboard/book" className="mt-4">
                  Book Appointment
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {displayedAppointments.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center gap-4 px-6 py-4 transition-colors hover:bg-surface-50">
                    <Avatar name={item.doctor} size="sm" />

                    <div className="min-w-0 flex-1 basis-36">
                      <p className="truncate text-sm font-bold text-slate-800">{item.service}</p>
                      <p className="truncate text-xs text-slate-500">with {item.doctor}</p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-700">{formatDate(item.date)}</p>
                      <p className="text-xs text-slate-500">{item.time}</p>
                    </div>

                    <StatusBadge status={item.status} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <section className="gradient-hero relative overflow-hidden rounded-2xl p-5 text-white shadow-lg shadow-primary-900/15">
            <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-14 -left-10 h-32 w-32 rounded-full bg-white/10" />

            <p className="relative text-xs font-semibold uppercase tracking-wider text-white/75">
              Next Appointment
            </p>

            {isLoading ? (
              <div className="relative mt-4 h-24 animate-pulse rounded-xl bg-white/15" />
            ) : next ? (
              <div className="relative mt-3">
                <p className="text-2xl font-extrabold">{next.time}</p>
                <p className="mt-0.5 text-sm font-medium text-white/85">{formatDate(next.date)}</p>

                <div className="mt-4 rounded-xl bg-white/15 p-3 ring-1 ring-white/20 backdrop-blur">
                  <p className="truncate text-sm font-bold">{next.service}</p>
                  <p className="truncate text-xs text-white/80">with {next.doctor}</p>
                </div>

                <Button
                  as={Link}
                  to="/dashboard/appointments"
                  variant="on-dark"
                  size="sm"
                  fullWidth
                  className="mt-4"
                >
                  Manage Visit
                </Button>
              </div>
            ) : (
              <div className="relative mt-3">
                <p className="text-lg font-bold">No visits scheduled</p>
                <p className="mt-1 text-sm text-white/80">
                  Pick a clinic service and reserve a time slot in under a minute.
                </p>
                <Button as={Link} to="/dashboard/book" variant="on-dark" size="sm" fullWidth className="mt-4">
                  Book Now
                </Button>
              </div>
            )}
          </section>

          <Card>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Your Calendar</p>
              {selectedDateKey && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDateKey('')
                    setMonth(new Date())
                  }}
                  className="text-xs font-semibold text-primary-600 hover:underline"
                >
                  Clear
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

          <Card>
            <h2 className="text-sm font-bold text-slate-900">Quick Links</h2>
            <div className="mt-3 space-y-2">
              <Link
                to="/dashboard/services"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-surface-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
              >
                Explore All Services
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard/book"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-surface-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
              >
                New Booking
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default Overview
