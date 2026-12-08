import { useEffect, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import PageHeader from '../../components/ui/PageHeader'
import SelectField from '../../components/ui/SelectField'
import Skeleton from '../../components/ui/Skeleton'
import { getSchedule, saveSchedule } from '../../services/doctorService'

// Hafte ki tarteeb Monday se Sunday (Sunday ka number 0 hai)
const WEEK = [
  { day: 1, name: 'Monday' },
  { day: 2, name: 'Tuesday' },
  { day: 3, name: 'Wednesday' },
  { day: 4, name: 'Thursday' },
  { day: 5, name: 'Friday' },
  { day: 6, name: 'Saturday' },
  { day: 0, name: 'Sunday' },
]

// 06:00 se 22:00 tak, har 30 minute ka
const TIMES = Array.from({ length: 33 }, (_, i) => {
  const minutes = 360 + i * 30
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
})

function to12h(time) {
  const [hours, minutes] = time.split(':').map(Number)
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const hours12 = hours % 12 === 0 ? 12 : hours % 12
  return `${hours12}:${String(minutes).padStart(2, '0')} ${suffix}`
}

const emptyRows = Object.fromEntries(
  WEEK.map(({ day }) => [day, { enabled: false, start: '09:00', end: '17:00' }])
)

function MySchedule() {
  const [rows, setRows] = useState(emptyRows)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [message, setMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let cancelled = false

    getSchedule()
      .then((data) => {
        if (cancelled) return
        const next = { ...emptyRows }
        for (const item of data.schedule) {
          next[item.day] = { enabled: true, start: item.start, end: item.end }
        }
        setRows(next)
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

  const updateRow = (day, changes) => {
    setRows((prev) => ({ ...prev, [day]: { ...prev[day], ...changes } }))
    setErrors((prev) => ({ ...prev, [day]: '' }))
    setSaveError('')
    setMessage('')
  }

  const handleSave = async () => {
    const newErrors = {}
    const payload = []

    for (const { day } of WEEK) {
      const row = rows[day]
      if (!row.enabled) continue
      if (row.end <= row.start) newErrors[day] = 'End time must be after start time'
      payload.push({ day, start: row.start, end: row.end })
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setIsSaving(true)
    setSaveError('')
    setMessage('')

    try {
      await saveSchedule(payload)
      setMessage('Schedule saved. Patients will see these hours when booking.')
    } catch (error) {
      setErrors(error.fieldErrors || {})
      setSaveError(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  const workingDays = WEEK.filter(({ day }) => rows[day].enabled).length

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Weekly Availability"
        subtitle="Set the days and hours patients can book with you. Existing appointments stay unaffected."
      >
        {!isLoading && !loadError && (
          <Button type="button" onClick={handleSave} isLoading={isSaving} loadingText="Saving...">
            Save Schedule
          </Button>
        )}
      </PageHeader>

      {loadError ? (
        <div className="mt-5 rounded-2xl border border-danger-200 bg-danger-50 p-8 text-center text-sm text-danger-600">
          {loadError}
        </div>
      ) : isLoading ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <>
          <Card padding="sm" className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <CalendarDays className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Working {workingDays} {workingDays === 1 ? 'day' : 'days'} a week
                </p>
                {message ? (
                  <p className="text-xs font-medium text-success-600">{message}</p>
                ) : saveError ? (
                  <p className="text-xs font-medium text-danger-500">{saveError}</p>
                ) : (
                  <p className="text-xs text-slate-500">Toggle any day on or off and pick 30-minute intervals.</p>
                )}
              </div>
            </div>

            <Badge variant={workingDays > 0 ? 'success' : 'warning'} dot>
              {workingDays > 0 ? 'Active Schedule' : 'All Days Off'}
            </Badge>
          </Card>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {WEEK.map(({ day, name }) => {
              const row = rows[day]
              return (
                <Card key={day} padding="none" className="overflow-hidden">
                  <div
                    className={`flex items-center justify-between border-b px-4 py-3 ${
                      row.enabled ? 'border-primary-100 bg-primary-50/60' : 'border-slate-100 bg-surface-50'
                    }`}
                  >
                    <p className={`text-sm font-bold ${row.enabled ? 'text-primary-900' : 'text-slate-500'}`}>
                      {name}
                    </p>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={row.enabled}
                      aria-label={`${name} available`}
                      onClick={() => updateRow(day, { enabled: !row.enabled })}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
                        row.enabled ? 'gradient-primary' : 'bg-slate-200'
                      }`}
                    >
                      <span
                        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                          row.enabled ? 'translate-x-5' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-4">
                    {row.enabled ? (
                      <div className="grid grid-cols-2 gap-3">
                        <SelectField
                          name={`start-${day}`}
                          label="Start"
                          size="sm"
                          value={row.start}
                          onChange={(e) => updateRow(day, { start: e.target.value })}
                        >
                          {TIMES.map((time) => (
                            <option key={time} value={time}>
                              {to12h(time)}
                            </option>
                          ))}
                        </SelectField>
                        <SelectField
                          name={`end-${day}`}
                          label="End"
                          size="sm"
                          value={row.end}
                          onChange={(e) => updateRow(day, { end: e.target.value })}
                        >
                          {TIMES.map((time) => (
                            <option key={time} value={time}>
                              {to12h(time)}
                            </option>
                          ))}
                        </SelectField>
                      </div>
                    ) : (
                      <p className="py-3 text-center text-sm text-slate-400">Day off — not accepting bookings</p>
                    )}

                    {errors[day] && <p className="mt-2 text-xs text-danger-500">{errors[day]}</p>}
                  </div>
                </Card>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

export default MySchedule
