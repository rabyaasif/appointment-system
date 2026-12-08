import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, Clock, ShieldCheck, Stethoscope } from 'lucide-react'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { categoryMeta } from '../data/services'
import { useAuth } from '../hooks/useAuth'

const steps = [
  {
    number: '1',
    title: 'Choose a Service',
    description: 'Browse consultations across General, Specialist, Dental, and Women & Child care with upfront fees.',
  },
  {
    number: '2',
    title: 'Pick Your Doctor',
    description: 'See doctors qualified for your chosen service along with their specialty and available days.',
  },
  {
    number: '3',
    title: 'Reserve a Slot',
    description: 'Select an open time slot with instant conflict protection and track status updates online.',
  },
]

const categoryDescriptions = {
  General: 'Everyday checkups, fevers, and follow-up visits.',
  Specialist: 'Heart, skin, bone, and focused medical care.',
  Dental: 'Routine checkups, cleaning, and dental consultations.',
  'Women & Child': 'Gynecology, pediatrics, and child vaccinations.',
}

function Home() {
  const { user, isLoading } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-surface-100">
      <header className="sticky top-0 z-30 border-b border-accent-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="gradient-primary flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm">
              <CalendarCheck className="h-5 w-5" />
            </span>
            <span className="text-base font-extrabold tracking-tight text-primary-900">Smart Appointment</span>
          </Link>

          <div className="flex items-center gap-2.5">
            {!isLoading && user ? (
              <Button as={Link} to="/dashboard" size="sm">
                Open Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <>
                <Button as={Link} to="/login" variant="secondary" size="sm">
                  Login
                </Button>
                <Button as={Link} to="/signup" size="sm">
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <section className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Badge variant="primary" dot>
              Smart Clinic Scheduling
            </Badge>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-primary-900 sm:text-4xl">
              Book doctor visits without the waiting room.
            </h1>
            <p className="mt-3 max-w-xl text-base text-slate-600">
              Explore clinic services, view real-time doctor availability, and manage every upcoming appointment from one calm, clear portal.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {!isLoading && user ? (
                <Button as={Link} to="/dashboard">
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <>
                  <Button as={Link} to="/signup">
                    Book an Appointment
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button as={Link} to="/login" variant="secondary">
                    Sign In
                  </Button>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-5 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary-500" />
                30-minute live slot checking
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary-500" />
                Verified patient &amp; doctor portals
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card padding="none" className="overflow-hidden border-accent-200 shadow-lg shadow-primary-900/5">
              <div className="gradient-hero px-6 py-5 text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/75">Quick Preview</p>
                <h2 className="mt-1 text-lg font-bold">Instant Slot Availability</h2>
              </div>

              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between rounded-xl bg-surface-50 p-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                      <Stethoscope className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-800">General Physician</p>
                      <p className="text-xs text-slate-500">30 min · Rs 1,500</p>
                    </div>
                  </div>
                  <Badge variant="success">Open</Badge>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {['09:30 AM', '10:00 AM', '11:30 AM'].map((slot, index) => (
                    <div
                      key={slot}
                      className={`rounded-lg py-2 text-center text-xs font-semibold ${
                        index === 1
                          ? 'gradient-primary text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {slot}
                    </div>
                  ))}
                </div>

                <p className="text-center text-xs text-slate-500">
                  Real-time schedules synced directly with each doctor&apos;s calendar.
                </p>
              </div>
            </Card>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-lg font-bold text-primary-900">How it works</h2>
          <p className="mt-1 text-sm text-slate-500">Three quick steps from choosing care to confirming your time.</p>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {steps.map((step) => (
              <Card key={step.number} interactive>
                <span className="gradient-primary inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white">
                  {step.number}
                </span>
                <h3 className="mt-3 text-base font-bold text-slate-900">{step.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{step.description}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-bold text-primary-900">Care Departments</h2>
          <p className="mt-1 text-sm text-slate-500">Focused services across four clinical categories.</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(categoryMeta).map(([name, meta]) => (
              <Card key={name} padding="sm" interactive className="flex items-start gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${meta.soft}`}>
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d={meta.icon} />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{name}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{categoryDescriptions[name]}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-accent-200 bg-white py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>Smart Appointment Management System</span>
          <span>Patient · Doctor · Admin Portal</span>
        </div>
      </footer>
    </div>
  )
}

export default Home
