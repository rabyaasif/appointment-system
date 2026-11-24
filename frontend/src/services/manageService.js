import { apiRequest } from './api'

export function getManagedAppointments(params = {}) {
  const query = new URLSearchParams(params).toString()
  return apiRequest(`/manage/appointments${query ? `?${query}` : ''}`)
}

export function updateAppointmentStatus(id, status) {
  return apiRequest(`/manage/appointments/${id}/status`, { method: 'PATCH', body: { status } })
}

export function getStats() {
  return apiRequest('/manage/stats')
}