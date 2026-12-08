import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  CalendarCheck,
  CalendarPlus,
  Clock,
  LayoutGrid,
  LogOut,
  Menu,
  Plus,
  Stethoscope,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Avatar from './ui/Avatar'
import Button from './ui/Button'

// Har menu ke saath likha hai kin roles ko nazar aayega
const navItems = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid, end: true, roles: ['patient', 'doctor', 'admin'] },
  { to: '/dashboard/services', label: 'Services', icon: Stethoscope, roles: ['patient'] },
  { to: '/dashboard/book', label: 'Book', icon: CalendarPlus, roles: ['patient'] },
  { to: '/dashboard/appointments', label: 'My Appointments', icon: CalendarCheck, roles: ['patient'] },
  { to: '/dashboard/manage-appointments', label: 'Appointments', icon: CalendarCheck, roles: ['doctor', 'admin'] },
  { to: '/dashboard/manage-services', label: 'Services', icon: Stethoscope, roles: ['admin'] },
  { to: '/dashboard/manage-doctors', label: 'Doctors', icon: Users, roles: ['admin'] },
  { to: '/dashboard/my-schedule', label: 'My Schedule', icon: Clock, roles: ['doctor'] },
]

function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const { user: authUser, logout } = useAuth()

  const roleLabel = authUser.role.charAt(0).toUpperCase() + authUser.role.slice(1)
  const visibleNav = navItems.filter((item) => item.roles.includes(authUser.role))

  const handleLogout = async () => {
    await logout().catch(() => {})
    navigate('/login')
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

  return (
    <div className="flex min-h-screen flex-col bg-surface-100">
      <header className="sticky top-0 z-30 border-b border-accent-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="flex items-center gap-2.5">
              <span className="gradient-primary flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm">
                <CalendarCheck className="h-5 w-5" />
              </span>
              <span className="text-base font-extrabold tracking-tight text-primary-900">
                Smart Appointment
              </span>
            </Link>
          </div>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 rounded-full border border-accent-200/80 bg-surface-50 p-1 lg:flex"
          >
            {visibleNav.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'gradient-primary text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-primary-700'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-full bg-surface-100 px-3 py-1 text-xs font-semibold text-slate-500 xl:inline-flex">
              {today}
            </span>

            {authUser.role === 'patient' && (
              <Button as={Link} to="/dashboard/book" size="sm" className="hidden sm:inline-flex">
                <Plus className="h-3.5 w-3.5" />
                Book Visit
              </Button>
            )}

            <div className="hidden items-center gap-2.5 rounded-full border border-accent-200 bg-surface-50 py-1 pl-1 pr-3 sm:flex">
              <Avatar name={authUser.name} size="sm" className="h-8! w-8! text-xs!" />
              <div className="leading-tight">
                <p className="max-w-28 truncate text-xs font-bold text-slate-800">{authUser.name}</p>
                <p className="text-xs text-slate-500">{roleLabel}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:border-danger-200 hover:bg-danger-50 hover:text-danger-600"
            >
              <LogOut className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-accent-200 bg-white px-4 py-3 lg:hidden">
            <div className="mb-3 flex items-center gap-3 rounded-2xl bg-surface-100 p-3 sm:hidden">
              <Avatar name={authUser.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-800">{authUser.name}</p>
                <p className="text-xs text-slate-500">{roleLabel} · {today}</p>
              </div>
            </div>

            <nav className="grid gap-1.5 sm:grid-cols-2">
              {visibleNav.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'gradient-primary text-white'
                          : 'text-slate-700 hover:bg-surface-100'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                )
              })}
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout
