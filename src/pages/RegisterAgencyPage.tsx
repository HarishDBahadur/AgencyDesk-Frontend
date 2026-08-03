import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, setToken } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../lib/api'
import { AuthShell } from '../components/AuthShell'
import { Button, inputClass } from '../components/ui'

export function RegisterAgencyPage() {
  const { refreshAgencies } = useAuth()
  const [agencyName, setAgencyName] = useState('')
  const [adminName, setAdminName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const resp = await api.post<{ access_token: string }>('/auth/register-agency', {
        agency_name: agencyName,
        admin_name: adminName,
        admin_email: email,
        admin_password: password,
      })
      setToken(resp.access_token)
      await refreshAgencies()
      window.location.href = '/agencies'
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title="Create your agency" subtitle="You'll be the first agency_admin">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}
        {[
          { label: 'Agency name', value: agencyName, set: setAgencyName, type: 'text' },
          { label: 'Your name', value: adminName, set: setAdminName, type: 'text' },
          { label: 'Email', value: email, set: setEmail, type: 'email' },
          { label: 'Password', value: password, set: setPassword, type: 'password' },
        ].map((f) => (
          <div key={f.label}>
            <label className="block text-sm font-medium text-slate-700 mb-1">{f.label}</label>
            <input type={f.type} required value={f.value} onChange={(e) => f.set(e.target.value)} className={inputClass} />
          </div>
        ))}
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Creating…' : 'Create agency'}
        </Button>
      </form>
      <p className="mt-6 text-sm text-slate-500 text-center">
        Already have an account?{' '}
        <Link to="/login" className="text-indigo-600 font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
