import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Avatar from './ui/Avatar'
import Button from './ui/Button'
import Card from './ui/Card'
import IconButton from './ui/IconButton'
import MiniCalendar from './ui/MiniCalendar'
import SelectField from './ui/SelectField'
import WeekCalendar from './ui/WeekCalendar'
import { getDoctors } from '../services/adminService'
import { getSchedule } from '../services/doctorService'
import { addDays, getWeekDays, timeToMinutes, to12h, toKey, weekLabel } from '../utils/calendar'

// Schedule se calendar ke pehle aur aakhri ghante
function hoursFrom(schedule) {
    if (schedule.length === 0) return null
    const starts = schedule.map((d) => timeToMinutes(d.start))
    const ends = schedule.map((d) => timeToMinutes(d.end))
    return {
        startHour: Math.floor(Math.min(...starts) / 60),
        endHour: Math.ceil(Math.max(...ends) / 60),
    }
}

function CalendarView({ appointments, isAdmin, onSelect }) {
    const [anchor, setAnchor] = useState(() => new Date())
    const [month, setMonth] = useState(() => new Date())
    const [doctors, setDoctors] = useState(null)
    const [doctorId, setDoctorId] = useState('')
    const [hours, setHours] = useState(null)

    // Sirf admin ko doctors ki list chahiye
    useEffect(() => {
        if (!isAdmin) return
        let cancelled = false

        getDoctors()
            .then((data) => {
                if (!cancelled) setDoctors(data.doctors)
            })
            .catch(() => {
                if (!cancelled) setDoctors([])
            })

        return () => {
            cancelled = true
        }
    }, [isAdmin])

    // Doctor ke apne schedule se calendar ke ghante tay hote hain
    useEffect(() => {
        if (isAdmin) return
        let cancelled = false

        getSchedule()
            .then((data) => {
                if (!cancelled) setHours(hoursFrom(data.schedule))
            })
            .catch(() => { })

        return () => {
            cancelled = true
        }
    }, [isAdmin])

    const goTo = (date) => {
        setAnchor(date)
        setMonth(date)
    }

    const days = getWeekDays(anchor)
    const weekKeys = days.map(toKey)
    const todayKey = toKey(new Date())

    // Admin ke liye aik waqt mein aik doctor (warna alag doctors ke appointments overlap karte hain)
    const calendarDoctor = isAdmin && doctors?.length ? doctorId || String(doctors[0].id) : ''

    // Cancel hui appointment ka waqt khali ho jata hai, isliye calendar mein nahi dikhate
    const shown = appointments.filter(
        (a) => a.status !== 'cancelled' && (!isAdmin || String(a.doctorId) === calendarDoctor)
    )
    const markedKeys = new Set(shown.map((a) => a.date))
    const todayList = shown
        .filter((a) => a.date === todayKey)
        .sort((a, b) => a.startTime.localeCompare(b.startTime))

    return (
        <div className="mt-5 grid gap-4 lg:grid-cols-4">
            <div className="space-y-4 lg:col-span-1">
                <Card>
                    <MiniCalendar
                        month={month}
                        onMonthChange={setMonth}
                        selectedKey={toKey(anchor)}
                        weekKeys={weekKeys}
                        markedKeys={markedKeys}
                        onSelect={goTo}
                    />
                </Card>

                <Card as="section" padding="none">
                    <div className="border-b border-accent-200 px-5 py-4">
                        <h2 className="text-base font-bold text-slate-900">Today</h2>
                        <p className="text-xs text-slate-500">
                            {todayList.length} {todayList.length === 1 ? 'appointment' : 'appointments'}
                        </p>
                    </div>

                    {todayList.length === 0 ? (
                        <p className="px-5 py-6 text-center text-sm text-slate-500">No appointments today.</p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {todayList.map((item) => (
                                <li key={item.id}>
                                    <button
                                        type="button"
                                        onClick={() => onSelect(item)}
                                        className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50"
                                    >
                                        <Avatar name={item.patient} size="sm" />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-slate-800">{item.patient}</p>
                                            <p className="truncate text-xs text-slate-500">{item.service}</p>
                                        </div>
                                        <p className="text-xs font-medium text-slate-600">{to12h(item.startTime)}</p>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            <Card as="section" padding="none" className="min-w-0 overflow-hidden lg:col-span-3">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-accent-200 px-5 py-4">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">{weekLabel(days)}</h2>
                        <p className="text-xs text-slate-500">{isAdmin ? 'One doctor at a time' : 'Your week'}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {isAdmin && doctors?.length > 0 && (
                            <SelectField
                                name="calendar-doctor"
                                label="Doctor"
                                hideLabel
                                size="sm"
                                className="w-56"
                                value={calendarDoctor}
                                onChange={(e) => setDoctorId(e.target.value)}
                            >
                                {doctors.map((d) => (
                                    <option key={d.id} value={d.id}>
                                        {d.name}
                                    </option>
                                ))}
                            </SelectField>
                        )}

                        <div className="flex items-center gap-2">
                            <IconButton icon={ChevronLeft} label="Previous week" onClick={() => goTo(addDays(anchor, -7))} />
                            <Button variant="secondary" size="sm" type="button" onClick={() => goTo(new Date())}>
                                Today
                            </Button>
                            <IconButton icon={ChevronRight} label="Next week" onClick={() => goTo(addDays(anchor, 7))} />
                        </div>
                    </div>
                </div>

                <WeekCalendar
                    days={days}
                    appointments={shown}
                    onSelect={onSelect}
                    startHour={hours?.startHour}
                    endHour={hours?.endHour}
                />
            </Card>
        </div>
    )
}

export default CalendarView