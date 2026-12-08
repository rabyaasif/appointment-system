import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, Clock } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import PageHeader from '../../components/ui/PageHeader'
import SelectField from '../../components/ui/SelectField'
import Skeleton from '../../components/ui/Skeleton'
import { createAppointment } from '../../services/appointmentService'
import { getServiceDoctors, getServices, getSlots } from '../../services/serviceService'

function toKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getNextDays(count) {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() + i)
    return {
      key: toKey(date),
      weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
      day: date.getDate(),
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      full: date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' }),
    }
  })
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-semibold text-slate-800">
        {value || <span className="font-normal text-slate-300">—</span>}
      </dd>
    </div>
  )
}

function BookAppointment() {
  const [searchParams] = useSearchParams()
  const dates = useMemo(() => getNextDays(7), [])

  const [services, setServices] = useState([])
  const [servicesLoading, setServicesLoading] = useState(true)
  const [servicesError, setServicesError] = useState('')

  const [serviceId, setServiceId] = useState(searchParams.get('service') ?? '')
  const [doctorId, setDoctorId] = useState('')
  const [dateKey, setDateKey] = useState(dates[0].key)
  const [slot, setSlot] = useState('')
  const [refreshCount, setRefreshCount] = useState(0)

  const [doctorsState, setDoctorsState] = useState({ serviceId: '', list: [] })
  const [slotsState, setSlotsState] = useState({ key: '', list: [], error: '' })

  const [isLoading, setIsLoading] = useState(false)
  const [bookError, setBookError] = useState('')
  const [booked, setBooked] = useState(null)

  useEffect(() => {
    let cancelled = false

    getServices()
      .then((data) => {
        if (!cancelled) setServices(data.services)
      })
      .catch((error) => {
        if (!cancelled) setServicesError(error.message)
      })
      .finally(() => {
        if (!cancelled) setServicesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!serviceId) return
    let cancelled = false

    getServiceDoctors(serviceId)
      .then((data) => {
        if (!cancelled) setDoctorsState({ serviceId, list: data.doctors })
      })
      .catch(() => {
        if (!cancelled) setDoctorsState({ serviceId, list: [] })
      })

    return () => {
      cancelled = true
    }
  }, [serviceId])

  const slotsKey = serviceId && doctorId ? `${serviceId}|${doctorId}|${dateKey}|${refreshCount}` : ''

  useEffect(() => {
    if (!slotsKey) return
    let cancelled = false

    getSlots(serviceId, doctorId, dateKey)
      .then((data) => {
        if (!cancelled) setSlotsState({ key: slotsKey, list: data.slots, error: '' })
      })
      .catch((error) => {
        if (!cancelled) setSlotsState({ key: slotsKey, list: [], error: error.message })
      })

    return () => {
      cancelled = true
    }
  }, [slotsKey, serviceId, doctorId, dateKey])

  const service = services.find((s) => String(s.id) === serviceId)
  const doctorsLoading = Boolean(serviceId) && doctorsState.serviceId !== serviceId
  const doctors = doctorsState.serviceId === serviceId ? doctorsState.list : []
  const doctor = doctors.find((d) => String(d.id) === doctorId)

  const slotsReady = slotsState.key === slotsKey
  const slots = slotsReady ? slotsState.list : []
  const slotsLoading = Boolean(slotsKey) && !slotsReady
  const slotsError = slotsReady ? slotsState.error : ''

  const selectedDate = dates.find((d) => d.key === dateKey)
  const selectedSlot = slots.find((s) => s.time === slot && s.available)
  const ready = Boolean(service && doctor && selectedSlot)

  const handleServiceChange = (e) => {
    setServiceId(e.target.value)
    setDoctorId('')
    setSlot('')
    setBookError('')
  }

  const handleDoctorSelect = (id) => {
    setDoctorId(String(id))
    setSlot('')
    setBookError('')
  }

  const handleDateChange = (key) => {
    setDateKey(key)
    setSlot('')
    setBookError('')
  }

  const handleConfirm = async () => {
    if (!ready) return
    setIsLoading(true)
    setBookError('')

    try {
      await createAppointment({
        serviceId: service.id,
        doctorId: doctor.id,
        date: dateKey,
        time: selectedSlot.time,
      })
      setBooked({
        service,
        doctor,
        date: selectedDate.full,
        slot: selectedSlot.label,
      })
    } catch (error) {
      setBookError(error.message)
      if (error.status === 409) {
        setSlot('')
        setRefreshCount((count) => count + 1)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setBooked(null)
    setServiceId('')
    setDoctorId('')
    setDateKey(dates[0].key)
    setSlot('')
    setBookError('')
  }

  if (booked) {
    return (
      <div className="mx-auto mt-6 flex max-w-md flex-col items-center rounded-3xl border border-slate-200/70 bg-white p-8 text-center shadow-sm">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-linear-to-br from-success-500 to-success-600 text-white shadow-lg shadow-success-500/30">
          <Check className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">Appointment Requested</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Your request is sent. It will show as Pending until the doctor confirms it.
        </p>

        <dl className="mt-5 w-full divide-y divide-slate-100 rounded-2xl bg-surface-50 px-5 py-1 text-sm">
          <SummaryRow label="Service" value={booked.service.name} />
          <SummaryRow label="Doctor" value={booked.doctor.name} />
          <SummaryRow label="Date" value={booked.date} />
          <SummaryRow label="Time" value={booked.slot} />
        </dl>

        <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">
          <Button as={Link} to="/dashboard/appointments" className="flex-1">
            My Appointments
          </Button>
          <Button variant="secondary" type="button" className="flex-1" onClick={resetForm}>
            Book Another
          </Button>
        </div>
      </div>
    )
  }

  const steps = [
    { number: 1, label: 'Service', done: Boolean(service), active: !service },
    { number: 2, label: 'Doctor', done: Boolean(doctor), active: Boolean(service) && !doctor },
    { number: 3, label: 'Date & Time', done: Boolean(selectedSlot), active: Boolean(doctor) },
  ]

  return (
    <div>
      <PageHeader title="Book Appointment" subtitle="Follow the three steps below to reserve your visit." />

      <Card padding="sm" className="mt-4">
        <div className="grid gap-3 sm:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 transition-colors ${
                step.active
                  ? 'bg-primary-50 ring-1 ring-primary-200'
                  : step.done
                    ? 'bg-success-50/70'
                    : 'bg-surface-50'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  step.done
                    ? 'bg-success-500 text-white'
                    : step.active
                      ? 'gradient-primary text-white'
                      : 'bg-slate-200 text-slate-600'
                }`}
              >
                {step.done ? <Check className="h-3.5 w-3.5" /> : step.number}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Step {step.number}</p>
                <p className="truncate text-sm font-bold text-slate-800">{step.label}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {servicesError && (
        <p className="mt-4 rounded-xl bg-danger-50 px-4 py-3 text-sm text-danger-600">{servicesError}</p>
      )}

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Card as="section">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">1. Choose Service</h2>
              {service && (
                <Badge variant="primary">
                  {service.category} · {service.duration} min
                </Badge>
              )}
            </div>

            <div className="mt-3">
              <SelectField
                label="Clinic Service"
                name="service"
                hideLabel
                value={service ? serviceId : ''}
                onChange={handleServiceChange}
                disabled={servicesLoading}
              >
                <option value="">{servicesLoading ? 'Loading services...' : 'Select a service'}</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — Rs {s.price.toLocaleString()} ({s.duration} min)
                  </option>
                ))}
              </SelectField>
            </div>
          </Card>

          <Card as="section">
            <h2 className="text-base font-bold text-slate-900">2. Choose Doctor</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {service ? `Doctors offering ${service.name}` : 'Select a service first to view eligible doctors'}
            </p>

            <div className="mt-3">
              {!service ? (
                <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-400">
                  Choose a service above to pick your doctor
                </div>
              ) : doctorsLoading ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <Skeleton key={i} variant="block" className="h-18" />
                  ))}
                </div>
              ) : doctors.length === 0 ? (
                <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-400">
                  No doctors are currently assigned to this service.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {doctors.map((d) => {
                    const isSelected = String(d.id) === doctorId
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => handleDoctorSelect(d.id)}
                        className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                          isSelected
                            ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-500/20'
                            : 'border-slate-200 bg-white hover:border-primary-200 hover:bg-surface-50'
                        }`}
                      >
                        <Avatar name={d.name} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-900">{d.name}</p>
                          <p className="truncate text-xs text-slate-500">{d.specialty || 'Specialist'}</p>
                        </div>
                        {isSelected && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-500 text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </Card>

          <Card as="section">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">3. Date &amp; Time Slot</h2>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full border border-slate-300 bg-white" /> Available
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-slate-200" /> Booked
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-7 gap-2">
              {dates.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => handleDateChange(d.key)}
                  className={`flex flex-col items-center rounded-xl py-2.5 transition-all duration-200 ${
                    dateKey === d.key
                      ? 'gradient-primary text-white shadow-md shadow-primary-600/25'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-primary-500 hover:text-primary-600'
                  }`}
                >
                  <span className="text-xs font-medium opacity-80">{d.weekday}</span>
                  <span className="text-base font-bold leading-tight">{d.day}</span>
                  <span className="text-xs opacity-80">{d.month}</span>
                </button>
              ))}
            </div>

            <div className="mt-4 min-h-36">
              {!doctor ? (
                <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-400">
                  Pick a doctor to load open time slots
                </div>
              ) : slotsLoading ? (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <Skeleton key={i} variant="block" className="h-9" />
                  ))}
                </div>
              ) : slotsError ? (
                <div className="flex h-36 items-center justify-center rounded-xl bg-danger-50 px-4 text-center text-sm text-danger-600">
                  {slotsError}
                </div>
              ) : slots.length === 0 ? (
                <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-300 px-4 text-center text-sm text-slate-400">
                  The doctor is not available on this day. Please pick another date.
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {slots.map((s) => (
                    <button
                      key={s.time}
                      type="button"
                      disabled={!s.available}
                      onClick={() => setSlot(s.time)}
                      className={`h-9 rounded-lg text-xs font-semibold transition-all duration-200 ${
                        slot === s.time
                          ? 'gradient-primary text-white shadow-md shadow-primary-600/25'
                          : !s.available
                            ? 'cursor-not-allowed bg-slate-100 text-slate-300 line-through'
                            : 'border border-slate-200 bg-white text-slate-700 hover:border-primary-500 hover:text-primary-600'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        <Card as="section" padding="none" className="overflow-hidden lg:sticky lg:top-24 lg:col-span-4">
          <div className="gradient-hero px-5 py-4 text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/75">Booking Receipt</p>
            <h2 className="mt-0.5 text-base font-bold">Appointment Summary</h2>
          </div>

          <div className="p-5">
            <dl className="divide-y divide-slate-100 text-sm">
              <SummaryRow label="Service" value={service?.name} />
              <SummaryRow label="Doctor" value={doctor?.name} />
              <SummaryRow label="Date" value={selectedDate.full} />
              <SummaryRow label="Time" value={selectedSlot?.label} />
              <SummaryRow
                label="Duration"
                value={
                  service && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {service.duration} min
                    </span>
                  )
                }
              />
            </dl>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-primary-50 px-4 py-3">
              <span className="text-sm font-medium text-slate-600">Consultation Fee</span>
              <span className="text-lg font-extrabold text-primary-700">
                {service ? `Rs ${service.price.toLocaleString()}` : '—'}
              </span>
            </div>

            {bookError && <p className="mt-3 text-center text-xs text-danger-500">{bookError}</p>}

            <div className="mt-4">
              <Button
                fullWidth
                type="button"
                onClick={handleConfirm}
                isLoading={isLoading}
                loadingText="Confirming..."
                disabled={!ready || isLoading}
              >
                Confirm Appointment
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default BookAppointment
