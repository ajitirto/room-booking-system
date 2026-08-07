import { api, unwrap } from './api'
import type { DashboardSummary } from '../types'

export function fetchDashboardSummary() {
  return unwrap<DashboardSummary>(() => api.get('/dashboard/summary'))
}
