import { ChevronLeft, ChevronRight } from 'lucide-react'
import { WEEKDAYS, fromKey, getMonthGrid, monthLabel, toKey } from '../../utils/calendar'

// Mahine ka chhota calendar. Chuna hua hafta halke rang mein, chuna hua din gehre rang mein.
// markedKeys: wo dino ki set jin mein appointments hain (chhota nuqta lagta hai)
function MiniCalendar({ month, onMonthChange, selectedKey, weekKeys = [], markedKeys = new Set(), onSelect }) {
  const todayKey = toKey(new Date())
  const grid = getMonthGrid(month)
  const rows = Array.from({ length: 6 }, (_, r) => grid.slice(r * 7, r * 7 + 7))

  const shiftMonth = (count) => {
    onMonthChange(new Date(month.getFullYear(), month.getMonth() + count, 1))
  }

  const arrowClass = 'rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900'

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">{monthLabel(month)}</h2>
        <div className="flex gap-1">
          <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)} className={arrowClass}>
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)} className={arrowClass}>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 text-center">
        {WEEKDAYS.map((day) => (
          <span key={day} className="py-1 text-xs font-medium text-slate-400">
            {day.slice(0, 2)}
          </span>
        ))}
      </div>

      <div className="space-y-0.5">
        {rows.map((row) => {
          const isSelectedWeek = row.some((cell) => weekKeys.includes(cell.key))
          return (
            <div key={row[0].key} className={`grid grid-cols-7 rounded-xl ${isSelectedWeek ? 'bg-primary-50' : ''}`}>
              {row.map((cell) => {
                const isSelected = cell.key === selectedKey
                const isToday = cell.key === todayKey
                return (
                  <button
                    key={cell.key}
                    type="button"
                    aria-label={cell.key}
                    aria-pressed={isSelected}
                    onClick={() => onSelect(fromKey(cell.key))}
                    className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors ${
                      isSelected
                        ? 'bg-primary-500 text-white'
                        : cell.inMonth
                        ? `text-slate-700 hover:bg-primary-100 ${isToday ? 'ring-1 ring-primary-500' : ''}`
                        : 'text-slate-300 hover:bg-primary-100'
                    }`}
                  >
                    {cell.day}
                    {markedKeys.has(cell.key) && (
                      <span
                        className={`absolute bottom-0.5 h-1 w-1 rounded-full ${isSelected ? 'bg-white' : 'bg-accent-500'}`}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default MiniCalendar