import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Calendar, Clock, X } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import IconButton from '../../components/ui/IconButton'
import Modal from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import SearchInput from '../../components/ui/SearchInput'
import Skeleton from '../../components/ui/Skeleton'
import StatusBadge from '../../components/ui/StatusBadge'
import Tabs from '../../components/ui/Tabs'
import { actionIcons } from '../../components/ui/icons'
import { useAuth } from '../../hooks/useAuth'
import { getManagedAppointments, updateAppointmentStatus } from '../../services/manageService'
import { capitalize, formatDate, todayKey } from '../../utils/format'

const tabs = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled']

const statusBorder = {
  pending: 'border-l-warning-500',
  confirmed: 'border-l-success-500',
  completed: 'border-l-info-500',
  cancelled: 'border-l-danger-500',
}

function ManageAppointments() {
  const { user } = useAuth()
  const isAdmin = user.role === 'admin'
  const [searchParams, setSearchParams] = useSearchParams()
  const today = todayKey()

  const initialDate = searchParams.get('date')
  const [dateFilter, setDateFilter] = useState(
    initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate) ? initialDate : ''
  )

  const [appointments, setAppointments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [activeTab, setActiveTab] = useState('All')
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)

  useEffect(() => {
    let cancelled = false

    getManagedAppointments()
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

  const applyDate = (value) => {
    setDateFilter(value)
    if (value) {
      setSearchParams({ date: value }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }
  }

  const dateScoped = dateFilter ? appointments.filter((a) => a.date === dateFilter) : appointments

  const countFor = (tab) =>
    tab === 'All' ? dateScoped.length : dateScoped.filter((a) => capitalize(a.status) === tab).length

  const query = search.trim().toLowerCase()
  const filtered = dateScoped.filter((a) => {
    const matchTab = activeTab === 'All' || capitalize(a.status) === activeTab
    const text = `${a.patient} ${a.service} ${a.doctor}`.toLowerCase()
    return matchTab && text.includes(query)
  })

  const changeStatus = async (item, status) => {
    setBusyId(item.id)
    setActionError('')

    try {
      await updateAppointmentStatus(item.id, status)
      setAppointments((prev) => prev.map((a) => (a.id === item.id ? { ...a, status } : a)))
    } catch (error) {
      setActionError(error.message)
    } finally {
      setBusyId(null)
      setCancelTarget(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Appointments"
        subtitle={
          isAdmin
            ? 'Manage bookings across the clinic.'
            : 'Review and update appointments booked with you.'
        }
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput value={search} onChange={setSearch} placeholder="Search patient, service or doctor..." />

          <div className="flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3">
            <Calendar className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              aria-label="Filter by date"
              value={dateFilter}
              onChange={(e) => applyDate(e.target.value)}
              className="bg-transparent text-sm text-slate-700 outline-none"
            />
            {dateFilter && (
              <button
                type="button"
                aria-label="Clear date filter"
                onClick={() => applyDate('')}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <Button
            type="button"
            variant={dateFilter === today ? 'primary' : 'secondary'}
            size="sm"
            className="h-11! rounded-xl! px-4!"
            onClick={() => applyDate(dateFilter === today ? '' : today)}
          >
            Today
          </Button>
        </div>
      </PageHeader>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs items={tabs} active={activeTab} onChange={setActiveTab} getCount={countFor} />
        {dateFilter && (
          <p className="text-xs font-semibold text-primary-600">
            Showing {formatDate(dateFilter)}
          </p>
        )}
      </div>

      {actionError && (
        <p className="mt-4 rounded-xl bg-danger-50 px-4 py-3 text-sm text-danger-600">{actionError}</p>
      )}

      {loadError ? (
        <div className="mt-5 rounded-2xl border border-danger-200 bg-danger-50 p-8 text-center text-sm text-danger-600">
          {loadError}
        </div>
      ) : isLoading ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm text-slate-500">
            {dateFilter
              ? `No appointments found for ${formatDate(dateFilter)}.`
              : 'No appointments found here.'}
          </p>
          {dateFilter && (
            <Button variant="secondary" type="button" size="sm" className="mt-3" onClick={() => applyDate('')}>
              Show all dates
            </Button>
          )}
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const busy = busyId === item.id
            return (
              <Card
                key={item.id}
                padding="md"
                interactive
                className={`flex flex-col justify-between border-l-4 ${statusBorder[item.status] ?? 'border-l-primary-500'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={item.patient} />
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-slate-900">{item.patient}</p>
                      <p className="truncate text-xs text-slate-500">{item.patientPhone}</p>
                    </div>
                  </div>

                  <StatusBadge status={item.status} />
                </div>

                <div className="mt-4 rounded-xl bg-surface-50 px-3.5 py-2.5 text-sm">
                  <p className="font-semibold text-slate-800">{item.service}</p>
                  {isAdmin && <p className="mt-0.5 text-xs text-slate-500">with {item.doctor}</p>}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                      <Clock className="h-3.5 w-3.5 text-primary-500" />
                      {formatDate(item.date)} · {item.time}
                    </span>
                    <span className="font-bold text-slate-900">Rs {item.price.toLocaleString()}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.status === 'pending' && (
                      <IconButton
                        icon={actionIcons.check}
                        label="Confirm"
                        variant="success"
                        isLoading={busy}
                        onClick={() => changeStatus(item, 'confirmed')}
                      />
                    )}
                    {item.status === 'confirmed' && (
                      <IconButton
                        icon={actionIcons.checkCircle}
                        label="Complete"
                        variant="info"
                        isLoading={busy}
                        onClick={() => changeStatus(item, 'completed')}
                      />
                    )}
                    {(item.status === 'pending' || item.status === 'confirmed') && (
                      <IconButton
                        icon={actionIcons.xCircle}
                        label="Cancel"
                        variant="danger"
                        disabled={busy}
                        onClick={() => setCancelTarget(item)}
                      />
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {cancelTarget && (
        <Modal onClose={() => setCancelTarget(null)} locked={busyId === cancelTarget.id} className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger-50 text-danger-500">
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">Cancel this appointment?</h2>
          <p className="mt-1.5 text-sm text-slate-500">
            {cancelTarget.service} for {cancelTarget.patient} on {formatDate(cancelTarget.date)} at{' '}
            {cancelTarget.time}.
          </p>

          <div className="mt-6 flex gap-3">
            <Button variant="secondary" type="button" className="flex-1" onClick={() => setCancelTarget(null)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              type="button"
              className="flex-1"
              isLoading={busyId === cancelTarget.id}
              loadingText="Cancelling..."
              onClick={() => changeStatus(cancelTarget, 'cancelled')}
            >
              Yes, cancel
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default ManageAppointments
