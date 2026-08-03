import { type ButtonHTMLAttributes, type ReactNode, useEffect } from 'react'
import { createPortal } from 'react-dom'

// Includes `w-full`, so a caller needing a narrower field must constrain it
// via a wrapping element's width, not by appending another `w-*` utility
// here - Tailwind's cascade order (not class-list order) decides ties
// between two width classes on the same element.
export const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
}

const VARIANT_CLASS: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-600/20',
  secondary: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50',
  ghost: 'text-slate-600 hover:bg-slate-100',
  danger: 'text-red-600 hover:bg-red-50',
}

export function Button({ variant = 'primary', size = 'md', className = '', ...props }: ButtonProps) {
  const sizeClass = size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-4 py-2 text-sm'
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none ${sizeClass} ${VARIANT_CLASS[variant]} ${className}`}
    />
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`bg-white border border-slate-200 rounded-xl shadow-sm shadow-slate-200/50 ${className}`}>{children}</div>
}

type BadgeTone = 'slate' | 'indigo' | 'blue' | 'violet' | 'green' | 'amber' | 'red' | 'teal'

const BADGE_TONE: Record<BadgeTone, string> = {
  slate: 'bg-slate-100 text-slate-600',
  indigo: 'bg-indigo-100 text-indigo-700',
  blue: 'bg-blue-100 text-blue-700',
  violet: 'bg-violet-100 text-violet-700',
  green: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-800',
  red: 'bg-red-100 text-red-700',
  teal: 'bg-teal-100 text-teal-700',
}

export function Badge({ tone = 'slate', children, className = '' }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${BADGE_TONE[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

export const PRIORITY_TONE: Record<string, BadgeTone> = {
  low: 'slate',
  medium: 'blue',
  high: 'amber',
  urgent: 'red',
}

export const STATUS_TONE: Record<string, BadgeTone> = {
  todo: 'slate',
  in_progress: 'blue',
  in_review: 'violet',
  done: 'green',
}

export const ROLE_TONE: Record<string, BadgeTone> = {
  agency_admin: 'indigo',
  agency_member: 'slate',
  client_user: 'teal',
}

export const ROLE_LABEL: Record<string, string> = {
  agency_admin: 'Admin',
  agency_member: 'Team member',
  client_user: 'Client',
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="text-center py-12 border border-dashed border-slate-300 rounded-xl">
      <p className="text-sm font-medium text-slate-600">{title}</p>
      {hint && <p className="text-sm text-slate-400 mt-1">{hint}</p>}
    </div>
  )
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
