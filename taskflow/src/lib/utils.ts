import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { isBefore, parseISO } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function isOverdue(dateString: string | null) {
  if (!dateString) return false
  return isBefore(parseISO(dateString), new Date())
}

export function getInitials(name: string) {
  if (!name) return ''
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2)
}

export const PRIORITY_CONFIG = {
  low: { color: 'blue' },
  medium: { color: 'yellow' },
  high: { color: 'orange' },
  urgent: { color: 'red' },
}
