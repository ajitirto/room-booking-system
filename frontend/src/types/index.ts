// ============ API Envelope ============
export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
  errors: string[]
}

// ============ Auth ============
export type UserRole = 'Admin' | 'User'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  departmentId: number
  departmentName: string
  isActive: boolean
}

export interface LoginResponse {
  accessToken: string
  user: User
}

// ============ Master Data ============
export interface Room {
  id: number
  name: string
  capacity: number
  facilities: string[]
  isActive: boolean
}

export interface Department {
  id: number
  name: string
}

// ============ Booking ============
export type BookingStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled'

export interface Booking {
  id: number
  roomId: number
  roomName: string
  userId: number
  userName: string
  departmentId: number
  departmentName: string
  startTime: string
  endTime: string
  status: BookingStatus
  purpose: string
  rejectionReason: string | null
}

// ============ Dashboard ============
export interface StatusCount {
  status: string
  count: number
}

export interface RoomOccupancy {
  roomId: number
  roomName: string
  totalBookings: number
  occupancyRate: number
}

export interface DepartmentUsage {
  departmentId: number
  departmentName: string
  totalBookings: number
}

export interface DashboardSummary {
  totalBookings: number
  approvedBookings: number
  pendingBookings: number
  rejectedBookings: number
  cancelledBookings: number
  occupancyRate: number
  bookingStatsByStatus: StatusCount[]
  roomOccupancy: RoomOccupancy[]
  departmentUsage: DepartmentUsage[]
}
