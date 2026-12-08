import { useEffect, useState } from 'react'
import { Clock, Plus } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import IconButton from '../../components/ui/IconButton'
import InputField from '../../components/ui/InputField'
import Modal from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import SelectField from '../../components/ui/SelectField'
import Skeleton from '../../components/ui/Skeleton'
import Tabs from '../../components/ui/Tabs'
import Textarea from '../../components/ui/Textarea'
import { actionIcons } from '../../components/ui/icons'
import { categories, categoryMeta } from '../../data/services'
import { createService, deleteService, updateService } from '../../services/adminService'
import { getServices } from '../../services/serviceService'

const categoryOptions = categories.filter((item) => item !== 'All')
const emptyForm = { name: '', category: '', duration: '', price: '', description: '' }

function ManageServices() {
  const [services, setServices] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  const [editing, setEditing] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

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

  const openAdd = () => {
    setFormData(emptyForm)
    setErrors({})
    setFormError('')
    setEditing({ id: null })
  }

  const openEdit = (service) => {
    setFormData({
      name: service.name,
      category: service.category,
      duration: String(service.duration),
      price: String(service.price),
      description: service.description,
    })
    setErrors({})
    setFormError('')
    setEditing({ id: service.id })
  }

  const closeForm = () => {
    if (!isSaving) setEditing(null)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
    setFormError('')
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.category) newErrors.category = 'Choose a category'
    if (!formData.duration) newErrors.duration = 'Duration is required'
    if (formData.price === '') newErrors.price = 'Price is required'
    if (!formData.description.trim()) newErrors.description = 'Description is required'
    return newErrors
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSaving(true)
    setFormError('')

    const payload = {
      name: formData.name.trim(),
      category: formData.category,
      description: formData.description.trim(),
      duration: formData.duration,
      price: formData.price,
    }

    try {
      if (editing.id) {
        const data = await updateService(editing.id, payload)
        setServices((prev) => prev.map((s) => (s.id === editing.id ? data.service : s)))
      } else {
        const data = await createService(payload)
        setServices((prev) => [...prev, data.service])
      }
      setEditing(null)
    } catch (error) {
      const fieldErrors = error.fieldErrors || {}
      setErrors(fieldErrors)
      if (Object.keys(fieldErrors).length === 0) setFormError(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  const openDelete = (service) => {
    setDeleteError('')
    setDeleteTarget(service)
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    setDeleteError('')

    try {
      await deleteService(deleteTarget.id)
      setServices((prev) => prev.filter((s) => s.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (error) {
      setDeleteError(error.message)
    } finally {
      setIsDeleting(false)
    }
  }

  const countFor = (cat) =>
    cat === 'All' ? services.length : services.filter((s) => s.category === cat).length

  const visibleServices =
    activeCategory === 'All' ? services : services.filter((s) => s.category === activeCategory)

  return (
    <div>
      <PageHeader title="Manage Services" subtitle="Add, edit or remove the services patients can book.">
        <Button type="button" onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Add Service
        </Button>
      </PageHeader>

      <Tabs
        items={categories}
        active={activeCategory}
        onChange={setActiveCategory}
        getCount={isLoading ? undefined : countFor}
        className="mt-4"
      />

      {isLoading ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : loadError ? (
        <div className="mt-5 rounded-2xl border border-danger-200 bg-danger-50 p-8 text-center text-sm text-danger-600">
          {loadError}
        </div>
      ) : visibleServices.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No services in this category yet.
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleServices.map((service) => {
            const meta = categoryMeta[service.category] ?? categoryMeta.General
            return (
              <Card key={service.id} padding="none" interactive className="flex flex-col overflow-hidden">
                <div className={`h-1.5 w-full bg-linear-to-r ${meta.gradient}`} />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${meta.soft}`}>
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d={meta.icon} />
                      </svg>
                    </div>

                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${meta.badge}`}>
                      {service.category}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900">{service.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">{service.description}</p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 bg-surface-50 px-5 py-3">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">Rs {service.price.toLocaleString()}</p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3 w-3" />
                      {service.duration} min
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <IconButton icon={actionIcons.edit} label="Edit" onClick={() => openEdit(service)} />
                    <IconButton icon={actionIcons.trash} label="Delete" variant="danger" onClick={() => openDelete(service)} />
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {editing && (
        <Modal onClose={closeForm} locked={isSaving} size="lg">
          <h2 className="text-lg font-bold text-slate-900">{editing.id ? 'Edit Service' : 'Add Service'}</h2>
          <p className="mb-4 mt-1 text-sm text-slate-500">
            {editing.id ? 'Update the details below.' : 'Fill in the details of the new service.'}
          </p>

          <form onSubmit={handleSave} noValidate className="space-y-1">
            <div className="grid gap-x-4 sm:grid-cols-2">
              <InputField
                label="Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                placeholder="e.g. ENT Specialist"
              />
              <div>
                <SelectField label="Category" name="category" value={formData.category} onChange={handleChange}>
                  <option value="">Select category</option>
                  {categoryOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </SelectField>
                <p className="mt-1 min-h-5 text-xs text-danger-500">{errors.category}</p>
              </div>
            </div>

            <div className="grid gap-x-4 sm:grid-cols-2">
              <InputField
                label="Duration (minutes)"
                name="duration"
                type="number"
                value={formData.duration}
                onChange={handleChange}
                error={errors.duration}
                placeholder="30"
              />
              <InputField
                label="Price (Rs)"
                name="price"
                type="number"
                value={formData.price}
                onChange={handleChange}
                error={errors.price}
                placeholder="2000"
              />
            </div>

            <Textarea
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              error={errors.description}
              placeholder="Short description of the service"
            />

            {formError && <p className="text-center text-sm text-danger-500">{formError}</p>}

            <div className="flex gap-3 pt-2">
              <Button variant="secondary" type="button" className="flex-1" disabled={isSaving} onClick={closeForm}>
                Cancel
              </Button>
              <div className="flex-1">
                <Button fullWidth isLoading={isSaving} loadingText="Saving...">
                  Save Service
                </Button>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal onClose={() => setDeleteTarget(null)} locked={isDeleting} className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger-50 text-danger-500">
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">Delete this service?</h2>
          <p className="mt-1.5 text-sm text-slate-500">
            {deleteTarget.name} will be removed for all patients.
          </p>

          {deleteError && <p className="mt-3 text-sm text-danger-500">{deleteError}</p>}

          <div className="mt-6 flex gap-3">
            <Button variant="secondary" type="button" className="flex-1" disabled={isDeleting} onClick={() => setDeleteTarget(null)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              type="button"
              className="flex-1"
              isLoading={isDeleting}
              loadingText="Deleting..."
              onClick={handleDelete}
            >
              Yes, delete
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default ManageServices
