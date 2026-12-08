import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import PageHeader from '../../components/ui/PageHeader'
import SearchInput from '../../components/ui/SearchInput'
import Skeleton from '../../components/ui/Skeleton'
import Tabs from '../../components/ui/Tabs'
import { categories, categoryMeta } from '../../data/services'
import { getServices } from '../../services/serviceService'

function Services() {
  const [services, setServices] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  useEffect(() => {
    let cancelled = false

    getServices()
      .then((data) => {
        if (!cancelled) setServices(data.services)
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

  const countFor = (cat) =>
    cat === 'All' ? services.length : services.filter((s) => s.category === cat).length

  const filtered = services.filter((service) => {
    const matchCategory = category === 'All' || service.category === category
    const text = `${service.name} ${service.description} ${service.category}`.toLowerCase()
    const matchSearch = text.includes(search.trim().toLowerCase())
    return matchCategory && matchSearch
  })

  return (
    <div>
      <PageHeader title="Clinic Services" subtitle="Browse consultations, compare fees, and book your slot.">
        <SearchInput value={search} onChange={setSearch} placeholder="Search services..." />
      </PageHeader>

      <Tabs
        items={categories}
        active={category}
        onChange={setCategory}
        getCount={isLoading ? undefined : countFor}
        className="mt-4"
      />

      {isLoading ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52" />
          ))}
        </div>
      ) : loadError ? (
        <div className="mt-6 rounded-2xl border border-danger-200 bg-danger-50 p-8 text-center text-sm text-danger-600">
          {loadError}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No services found. Try a different search or category.
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => {
            const meta = categoryMeta[service.category] ?? categoryMeta.General
            return (
              <Card
                key={service.id}
                padding="none"
                interactive
                className="flex flex-col overflow-hidden hover:-translate-y-0.5"
              >
                <div className={`h-1.5 w-full bg-linear-to-r ${meta.gradient}`} />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${meta.soft}`}>
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d={meta.icon} />
                      </svg>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${meta.badge}`}>
                      {service.category}
                    </span>
                  </div>

                  <h3 className="mt-3.5 text-base font-bold text-slate-900">{service.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">{service.description}</p>

                  <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{service.duration} minutes session</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 bg-surface-50 px-5 py-3.5">
                  <div>
                    <p className="text-xs text-slate-500">Fee</p>
                    <p className="text-base font-extrabold leading-tight text-slate-900">
                      Rs {service.price.toLocaleString()}
                    </p>
                  </div>

                  <Button as={Link} to={`/dashboard/book?service=${service.id}`} size="sm">
                    Book
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Services
