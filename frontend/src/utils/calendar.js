export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function pad(n) {
  return String(n).padStart(2, '0')
}

// Date se 'YYYY-MM-DD' (apne computer ke time ke hisaab se)
export function toKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// 'YYYY-MM-DD' se Date (raat ke 12 baje)
export function fromKey(key) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(date, count) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  next.setDate(next.getDate() + count)
  return next
}

// Hafta Monday se shuru hota hai
export function startOfWeek(date) {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const sinceMonday = (day.getDay() + 6) % 7
  day.setDate(day.getDate() - sinceMonday)
  return day
}

// Hafte ke 7 din (Monday se Sunday)
export function getWeekDays(date) {
  const monday = startOfWeek(date)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

// Mahine ka grid: 6 hafte x 7 din = 42 khane
export function getMonthGrid(date) {
  const first = new Date(date.getFullYear(), date.getMonth(), 1)
  const start = startOfWeek(first)
  return Array.from({ length: 42 }, (_, i) => {
    const day = addDays(start, i)
    return {
      key: toKey(day),
      day: day.getDate(),
      inMonth: day.getMonth() === date.getMonth(),
    }
  })
}

// '09:30' se minutes (570)
export function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

// '14:30' se '2:30 PM'
export function to12h(time) {
  const [hours, minutes] = time.split(':').map(Number)
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const hours12 = hours % 12 === 0 ? 12 : hours % 12
  return `${hours12}:${pad(minutes)} ${suffix}`
}

// 14 se '2 PM'
export function hourLabel(hour) {
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hours12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hours12} ${suffix}`
}

export function monthLabel(date) {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

// Hafte ka title, jaise '16 Nov - 22 Nov 2026'
export function weekLabel(days) {
  const format = (date) => date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
  return `${format(days[0])} - ${format(days[6])} ${days[6].getFullYear()}`
}