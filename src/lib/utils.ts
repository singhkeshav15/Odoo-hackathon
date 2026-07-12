import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: string | null | undefined): string {
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | null | undefined): string {
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function timeAgo(date: string | null | undefined): string {
  if (!date) return '—'
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  const intervals = [
    { label: 'y', seconds: 31536000 },
    { label: 'mo', seconds: 2592000 },
    { label: 'd', seconds: 86400 },
    { label: 'h', seconds: 3600 },
    { label: 'm', seconds: 60 },
  ]
  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds)
    if (count >= 1) return `${count}${interval.label} ago`
  }
  return 'just now'
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export type AssetStatus =
  | 'available'
  | 'allocated'
  | 'reserved'
  | 'under_maintenance'
  | 'lost'
  | 'retired'
  | 'disposed'

export type EmployeeRole = 'employee' | 'dept_head' | 'asset_manager' | 'admin'

export const ROLE_LABELS: Record<EmployeeRole, string> = {
  employee: 'Employee',
  dept_head: 'Department Head',
  asset_manager: 'Asset Manager',
  admin: 'Admin',
}

export const STATUS_LABELS: Record<AssetStatus, string> = {
  available: 'Available',
  allocated: 'Allocated',
  reserved: 'Reserved',
  under_maintenance: 'Under Maintenance',
  lost: 'Lost',
  retired: 'Retired',
  disposed: 'Disposed',
}
