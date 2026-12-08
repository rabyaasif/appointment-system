import { useEffect, useState } from 'react'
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
import CalendarView from '../../components/CalendarView'
import { useAuth } from '../../hooks/useAuth'
import { getManagedAppointments, updateAppointmentStatus } from '../../services/manageService'
import { to12h } from '../../utils/calendar'
import { formatDate, capitalize } from '../../utils/format'

const tabs = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled']
const views = ['Calendar', 'List']

function DetailRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-semibold text-slate-800">{value}</dd>
    </div>
  )
}

function ManageAppointments() {
  const { user } = useAuth()
  const isAdmin = user.role === 'admin'

  const [appointments, setAppointments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [view, setView] = useState('Calendar')
  const [activeTab, setActiveTab] = useState('All')
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [selectedId, setSelectedId] = useState(null)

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

  // Popup ki appointment list se hi li jati hai, isliye status badalte hi popup bhi badal jata hai
  const selected = appointments.find((a) => a.id === selectedId)
  const selectedBusy = selected ? busyId === selected.id : false

  const countFor = (tab) =>
    tab === 'All' ? appointments.length : appointments.filter((a) => capitalize(a.status) === tab).length

  const query = search.trim().toLowerCase()
  const filtered = appointments.filter((a) => {
    const matchTab = activeTab === 'All' || capitalize(a.status) === activeTab
    const text = `${a.patient} ${a.service} ${a.doctor}`.toLowerCase()
    return matchTab && text.includes(query)
  })

  const openDetail = (item) => {
    setActionError('')
    setSelectedId(item.id)
  }

  const startCancel = (item) => {
    setSelectedId(null)
    setCancelTarget(item)
  }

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
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Appointments"
        subtitle={isAdmin ? 'All appointments across the clinic.' : 'Appointments booked with you.'}
      >
        {view === 'List' && (
          <SearchInput value={search} onChange={setSearch} placeholder="Search patient, service or doctor..." />
        )}
      </PageHeader>

      <Tabs items={views} active={view} onChange={setView} className="mt-4" />

      {actionError && !selected && (
        <p className="mt-4 rounded-xl bg-danger-50 px-4 py-3 text-sm text-danger-600">{actionError}</p>
      )}

      {loadError ? (
        <div className="mt-5 rounded-2xl border border-danger-200 bg-danger-50 p-8 text-center text-sm text-danger-600">
          {loadError}
        </div>
      ) : isLoading ? (
        <Skeleton variant="block" className="mt-5 h-96" />
      ) : view === 'Calendar' ? (
        <CalendarView appointments={appointments} isAdmin={isAdmin} onSelect={openDetail} />
      ) : (
        <>
          <Tabs items={tabs} active={activeTab} onChange={setActiveTab} getCount={countFor} className="mt-4" />

          {filtered.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              No appointments found here.
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {filtered.map((item) => {
                const busy = busyId === item.id
                return (
                  <Card
                    as="li"
                    key={item.id}
                    padding="sm"
                    interactive
                    className="flex flex-wrap items-center gap-4"
                  >
                    <Avatar name={item.patient} />

                    <div className="min-w-0 flex-1 basis-44">
                      <p className="truncate text-sm font-semibold text-slate-800">{item.patient}</p>
                      <p className="truncate text-xs text-slate-500">{item.patientPhone}</p>
                    </div>

                    <div className="min-w-0 flex-1 basis-40">
                      <p className="truncate text-sm font-medium text-slate-700">{item.service}</p>
                      {isAdmin && <p className="truncate text-xs text-slate-500">with {item.doctor}</p>}
                    </div>

                    <div className="w-28">
                      <p className="text-sm font-medium text-slate-700">{formatDate(item.date)}</p>
                      <p className="text-xs text-slate-500">{item.time}</p>
                    </div>

                    <p className="w-20 text-sm font-bold text-slate-800">Rs {item.price.toLocaleString()}</p>

                    <StatusBadge status={item.status} className="w-28 justify-center" />

                    <div className="flex w-32 justify-end gap-2">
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
                  </Card>
                )
              })}
            </ul>
          )}
        </>
      )}

      {selected && (
        <Modal onClose={() => setSelectedId(null)} locked={selectedBusy}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={selected.patient} />
              <div className="min-w-0">
                <h2 className="truncate text-lg font-bold text-slate-900">{selected.patient}</h2>
                <p className="text-xs text-slate-500">{selected.patientPhone}</p>
              </div>
            </div>
            <StatusBadge status={selected.status} />
          </div>

          <dl className="mt-5 divide-y divide-slate-100 text-sm">
            <DetailRow label="Service" value={selected.service} />
            {isAdmin && <DetailRow label="Doctor" value={selected.doctor} />}
            <DetailRow label="Date" value={formatDate(selected.date)} />
            <DetailRow label="Time" value={`${to12h(selected.startTime)} - ${to12h(selected.endTime)}`} />
            <DetailRow label="Fee" value={`Rs ${selected.price.toLocaleString()}`} />
          </dl>

          {actionError && <p className="mt-3 text-center text-sm text-danger-500">{actionError}</p>}

          <div className="mt-6 flex gap-3">
            {selected.status === 'pending' && (
              <Button
                variant="success"
                type="button"
                className="flex-1"
                isLoading={selectedBusy}
                loadingText="Saving..."
                onClick={() => changeStatus(selected, 'confirmed')}
              >
                Confirm
              </Button>
            )}
            {selected.status === 'confirmed' && (
              <Button
                variant="info"
                type="button"
                className="flex-1"
                isLoading={selectedBusy}
                loadingText="Saving..."
                onClick={() => changeStatus(selected, 'completed')}
              >
                Complete
              </Button>
            )}
            {(selected.status === 'pending' || selected.status === 'confirmed') && (
              <Button
                variant="danger-outline"
                type="button"
                className="flex-1"
                disabled={selectedBusy}
                onClick={() => startCancel(selected)}
              >
                Cancel
              </Button>
            )}
            {(selected.status === 'completed' || selected.status === 'cancelled') && (
              <Button variant="secondary" type="button" className="flex-1" onClick={() => setSelectedId(null)}>
                Close
              </Button>
            )}
          </div>
        </Modal>
      )}

      {cancelTarget && (
        <Modal onClose={() => setCancelTarget(null)} className="text-center">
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