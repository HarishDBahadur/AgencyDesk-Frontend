import { useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Badge, Card, ROLE_LABEL, ROLE_TONE } from '../components/ui'
import { LogoutIcon } from '../components/icons'

export function AgencyPickerPage() {
  const { agencies, me, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (agencies.length === 1) {
      navigate(`/a/${agencies[0].agency_id}/projects`, { replace: true })
    }
  }, [agencies, navigate])

  if (agencies.length === 0) return null
  if (agencies.length === 1) return <Navigate to={`/a/${agencies[0].agency_id}/projects`} replace />

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-xl font-semibold text-slate-900">Choose a workspace</h1>
          <button onClick={logout} className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600">
            <LogoutIcon className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-slate-500 mb-6">Signed in as {me?.email}</p>
        <div className="space-y-2">
          {agencies.map((a) => (
            <button key={a.agency_id} onClick={() => navigate(`/a/${a.agency_id}/projects`)} className="w-full text-left">
              <Card className="px-4 py-3.5 hover:border-indigo-300 hover:shadow-md transition-all flex items-center justify-between">
                <span className="font-medium text-slate-900">{a.agency_name}</span>
                <Badge tone={ROLE_TONE[a.role]}>{ROLE_LABEL[a.role]}</Badge>
              </Card>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
