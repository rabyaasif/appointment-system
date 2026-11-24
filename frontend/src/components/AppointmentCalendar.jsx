import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Card from './ui/Card'
import Button from './ui/Button'
import IconButton from './ui/IconButton'
import Skeleton from './ui/Skeleton'
import WeekCalendar from './ui/WeekCalendar'
import { getManagedAppointments } from '../services/manageService'
import { addDays, getWeekDays, toKey, weekLabel } from '../utils/calendar'

// Hafte ka calendar jis mein card, hafte ke teer aur data load karna sab shamil hai.
// children: header mein daayen taraf ki koi cheez (jaise doctor ka dropdown).
function AppointmentCalendar({ doctorId = '', onSelect, className = '', children }) {
  const [anchor, setAnchor] = useState(() => new Date())
  const [data, setData] = useState({ key: '', list: [], error: '' })

  const days = getWeekDays(anchor)
  const from = toKey(days[0])
  const to = toKey(days[6])
  const rangeKey = `${from}|${to}|${doctorId}`

  useEffect(() => {
    let cancelled = false
    const params = { from, to }
    if (doctorId) params.doctorId = doctorId

    getManagedAppointments(params)
      .then((res) => {
        if (!cancelled) setData({ key: rangeKey, list: res.appointments, error: '' })
      })
      .catch((error) => {
        if (!cancelled) setData({ key: rangeKey, list: [], error: error.message })
      })

    return () => {
      cancelled = true
    }
  }, [from, to, doctorId, rangeKey])

  const isLoading = data.key !== rangeKey
  // Cancel hui appointment ka waqt khali ho jata hai, isliye calendar mein nahi dikhate
  const visible = data.list.filter((a) => a.status !== 'cancelled')

  return (
    <Card as="section" padding="none" className={`overflow-hidden ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-accent-200 px-5 py-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Calendar</h2>
          <p className="text-xs text-slate-500">{weekLabel(days)}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {children}
          <div className="flex items-center gap-2">
            <IconButton icon={ChevronLeft} label="Previous week" onClick={() => setAnchor(addDays(anchor, -7))} />
            <Button variant="secondary" size="sm" type="button" onClick={() => setAnchor(new Date())}>
              Today
            </Button>
            <IconButton icon={ChevronRight} label="Next week" onClick={() => setAnchor(addDays(anchor, 7))} />
          </div>
        </div>
      </div>

      {data.error && <p className="bg-danger-50 px-5 py-3 text-sm text-danger-600">{data.error}</p>}

      {isLoading ? (
        <Skeleton variant="block" className="h-96 rounded-none" />
      ) : (
        <WeekCalendar days={days} appointments={visible} onSelect={onSelect} />
      )}

      {!isLoading && !data.error && visible.length === 0 && (
        <p className="py-4 text-center text-sm text-slate-500">No appointments this week.</p>
      )}
    </Card>
  )
}

export default AppointmentCalendar