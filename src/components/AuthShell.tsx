import type { ReactNode } from 'react'

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-6">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">A</div>
          <span className="font-semibold text-slate-900 text-lg tracking-tight">AgencyDesk</span>
        </div>
        <div className="bg-white p-8 rounded-2xl shadow-sm shadow-slate-200/50 border border-slate-200">
          <h1 className="text-lg font-semibold text-slate-900 mb-1">{title}</h1>
          <p className="text-sm text-slate-500 mb-6">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  )
}
