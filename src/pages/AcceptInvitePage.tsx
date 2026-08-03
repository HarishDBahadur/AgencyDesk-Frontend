import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, setToken, ApiError } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { AuthShell } from '../components/AuthShell'
import { Button, inputClass } from '../components/ui'

export function AcceptInvitePage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const { refreshAgencies } = useAuth()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const resp = await api.post<{ access_token: string }>('/invites/accept', { token, name, password })
      setToken(resp.access_token)
      await refreshAgencies()
      setDone(true)
      window.location.href = '/agencies'
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong')
    }
  }

  if (!token) {
    return <div className="min-h-screen flex items-center justify-center text-slate-400 text-sm">Missing invite token.</div>
  }

  return (
    <AuthShell
      title="Accept invite"
      subtitle="If you already have an AgencyDesk account with this email, your existing password is used and these fields are ignored."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Your name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </div>
        <Button type="submit" disabled={done} className="w-full">
          {done ? 'Joined!' : 'Join'}
        </Button>
      </form>
    </AuthShell>
  )
}
