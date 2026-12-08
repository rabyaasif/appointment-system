import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import IconButton from '../../components/ui/IconButton'
import Modal from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import Skeleton from '../../components/ui/Skeleton'
import StatusBadge from '../../components/ui/StatusBadge'
import Tabs from '../../components/ui/Tabs'
import { actionIcons } from '../../components/ui/icons'
import { cancelAppointment, getMyAppointments } from '../../services/appointmentService'
import { capitalize, formatDate } from '../../utils/format'

const tabs = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled']

const statusBorder = {
  pending: 'border-l-warning-500',
  confirmed: 'border-l-success-500',
  completed: 'border-l-info-500',
  cancelled: 'border-l-danger-500',
}

function dateParts(iso) {
  const d = new Date(`${iso}T00:00:00`)
  return {
    day: d.getDate(),
    month: d.toLocaleDateString('en-US', { month: 'short' }),
    weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
  }
}

function MyAppointments() {
  const [appointments, setAppointments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [activeTab, setActiveTab] = useState('All')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')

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

  const countFor = (tab) =>
    tab === 'All' ? appointments.length : appointments.filter((a) => capitalize(a.status) === tab).length

  const filtered =
    activeTab === 'All' ? appointments : appointments.filter((a) => capitalize(a.status) === activeTab)

  const openCancel = (item) => {
    setCancelError('')
    setCancelTarget(item)
  }

  const handleCancel = async () => {
    setIsCancelling(true)
    setCancelError('')

    try {
      await cancelAppointment(cancelTarget.id)
      setAppointments((prev) =>
        prev.map((a) => (a.id === cancelTarget.id ? { ...a, status: 'cancelled' } : a))
      )
      setCancelTarget(null)
    } catch (error) {
      setCancelError(error.message)
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <div>
      <PageHeader title="My Appointments" subtitle="Track visit statuses, fees, and upcoming times.">
        <Button as={Link} to="/dashboard/book" size="sm">
          Book New Visit
        </Button>
      </PageHeader>

      <Tabs items={tabs} active={activeTab} onChange={setActiveTab} getCount={countFor} className="mt-4" />

      {isLoading ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      ) : loadError ? (
        <div className="mt-5 rounded-2xl border border-danger-200 bg-danger-50 p-8 text-center text-sm text-danger-600">
          {loadError}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm text-slate-500">No appointments found here.</p>
          <Button as={Link} to="/dashboard/book" className="mt-4">
            Book Appointment
          </Button>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const canCancel = item.status === 'pending' || item.status === 'confirmed'
            const parts = dateParts(item.date)
            return (
              <Card
                key={item.id}
                padding="md"
                interactive
                className={`flex flex-col justify-between border-l-4 ${statusBorder[item.status] ?? 'border-l-primary-500'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-14 w-13 shrink-0 flex-col items-center justify-center rounded-xl bg-surface-100 text-center">
                      <span className="text-xs font-semibold uppercase text-slate-500">{parts.month}</span>
                      <span className="text-lg font-extrabold leading-none text-primary-900">{parts.day}</span>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-slate-900">{item.service}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Avatar name={item.doctor} size="sm" className="h-6! w-6! text-xs!" />
                        <p className="truncate text-xs font-medium text-slate-500">
                          {item.doctor}
                          {item.specialty ? ` · ${item.specialty}` : ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  <StatusBadge status={item.status} />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                      <Clock className="h-3.5 w-3.5 text-primary-500" />
                      {parts.weekday}, {item.time}
                    </span>
                    <span className="font-bold text-slate-900">Rs {item.price.toLocaleString()}</span>
                  </div>

                  {canCancel && (
                    <IconButton
                      icon={actionIcons.xCircle}
                      label="Cancel appointment"
                      variant="danger"
                      onClick={() => openCancel(item)}
                    />
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {cancelTarget && (
        <Modal onClose={() => setCancelTarget(null)} locked={isCancelling} className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger-50 text-danger-500">
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">Cancel this appointment?</h2>
          <p className="mt-1.5 text-sm text-slate-500">
            {cancelTarget.service} with {cancelTarget.doctor} on {formatDate(cancelTarget.date)} at{' '}
            {cancelTarget.time}.
          </p>

          {cancelError && <p className="mt-3 text-sm text-danger-500">{cancelError}</p>}

          <div className="mt-6 flex gap-3">
            <Button variant="secondary" type="button" className="flex-1" disabled={isCancelling} onClick={() => setCancelTarget(null)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              type="button"
              className="flex-1"
              isLoading={isCancelling}
              loadingText="Cancelling..."
              onClick={handleCancel}
            >
              Yes, cancel
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default MyAppointments
