import { WEEKDAYS, toKey, timeToMinutes, to12h, hourLabel } from '../../utils/calendar'

const HOUR_HEIGHT = 60

// Status ke rang (DESIGN_SYSTEM.md, section 2.2)
const blockStyles = {
  pending: 'border-warning-500 bg-warning-50',
  confirmed: 'border-success-500 bg-success-50',
  completed: 'border-info-500 bg-info-50',
  cancelled: 'border-danger-500 bg-danger-50 opacity-60',
}

// Aik doctor ke appointments aapas mein overlap nahi hote,
// isliye har block seedha apni jagah par baith jata hai.
function WeekCalendar({ days, appointments, onSelect, startHour = 8, endHour = 18 }) {
  const now = new Date()
  const todayKey = toKey(now)
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  // Kam az kam startHour se endHour tak, lekin appointment bahar ho to daira barha do
  let firstHour = startHour
  let lastHour = endHour
  for (const item of appointments) {
    firstHour = Math.min(firstHour, Math.floor(timeToMinutes(item.startTime) / 60))
    lastHour = Math.max(lastHour, Math.ceil(timeToMinutes(item.endTime) / 60))
  }

  const hours = Array.from({ length: lastHour - firstHour }, (_, i) => firstHour + i)
  const topOf = (minutes) => ((minutes - firstHour * 60) / 60) * HOUR_HEIGHT

  return (
    <div className="overflow-x-auto">
      <div className="min-w-180">
        <div className="flex border-b border-accent-200 bg-white">
          <div className="w-14 shrink-0" />
          {days.map((day) => {
            const isToday = toKey(day) === todayKey
            return (
              <div key={toKey(day)} className="flex-1 py-3 text-center">
                <p className="text-xs font-medium text-slate-500">{WEEKDAYS[(day.getDay() + 6) % 7]}</p>
                <p
                  className={`mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${isToday ? 'bg-primary-500 text-white' : 'text-slate-800'
                    }`}
                >
                  {day.getDate()}
                </p>
              </div>
            )
          })}
        </div>

        <div className="flex" style={{ height: hours.length * HOUR_HEIGHT }}>
          <div className="relative w-14 shrink-0">
            {hours.map(
              (hour, i) =>
                i > 0 && (
                  <span
                    key={hour}
                    className="absolute right-2 -translate-y-1/2 text-xs text-slate-400"
                    style={{ top: i * HOUR_HEIGHT }}
                  >
                    {hourLabel(hour)}
                  </span>
                )
            )}
          </div>

          {days.map((day) => {
            const key = toKey(day)
            const dayItems = appointments.filter((a) => a.date === key)
            const showNow = key === todayKey && nowMinutes >= firstHour * 60 && nowMinutes <= lastHour * 60

            return (
              <div key={key} className="relative flex-1 border-l border-accent-200">
                {hours.map((hour, i) => (
                  <div
                    key={hour}
                    className="absolute inset-x-0 border-t border-accent-100"
                    style={{ top: i * HOUR_HEIGHT }}
                  />
                ))}

                {showNow && (
                  <div className="absolute inset-x-0 z-10 border-t-2 border-primary-500" style={{ top: topOf(nowMinutes) }}>
                    <span className="absolute -left-1 -top-1.5 h-2.5 w-2.5 rounded-full bg-primary-500" />
                  </div>
                )}

                {dayItems.map((item) => {
                  const start = timeToMinutes(item.startTime)
                  const end = timeToMinutes(item.endTime)
                  const top = topOf(start)
                  const height = topOf(end) - top
                  const compact = height < 44

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelect?.(item)}
                      aria-label={`${item.patient}, ${to12h(item.startTime)} to ${to12h(item.endTime)}, ${item.status}`}
                      className={`absolute inset-x-1 overflow-hidden rounded-lg border-l-4 px-2 py-0.5 text-left transition-shadow duration-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40 ${blockStyles[item.status]}`}
                      style={{ top: top + 1, height: height - 2 }}
                    >
                      {compact ? (
                        <p className="truncate text-xs font-semibold text-slate-800">
                          {item.patient} <span className="font-normal text-slate-500">· {to12h(item.startTime)}</span>
                        </p>
                      ) : (
                        <>
                          <p className="truncate text-xs font-semibold text-slate-800">{item.patient}</p>
                          <p className="truncate text-xs text-slate-500">{to12h(item.startTime)}</p>
                        </>
                      )}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default WeekCalendar