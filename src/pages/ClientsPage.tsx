import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { Client } from '../lib/types'
import { useWorkspace } from '../components/useWorkspace'
import { Button, Card, EmptyState, inputClass } from '../components/ui'
import { ClientsIcon } from '../components/icons'

export function ClientsPage() {
  const { agencyId } = useWorkspace()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')

  async function load() {
    setClients(await api.get<Client[]>(`/agencies/${agencyId}/clients`))
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agencyId])

  async function createClient(e: React.FormEvent) {
    e.preventDefault()
    await api.post(`/agencies/${agencyId}/clients`, { name })
    setName('')
    load()
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900 mb-1">Clients</h1>
      <p className="text-sm text-slate-500 mb-6">The companies you work with — each gets isolated client-portal access.</p>

      <form onSubmit={createClient} className="flex gap-2 mb-8 max-w-md">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Client name" className={inputClass} />
        <Button type="submit" className="shrink-0">
          Add client
        </Button>
      </form>

      {!loading && clients.length === 0 && <EmptyState title="No clients yet" hint="Add your first client to start a project for them." />}

      <div className="grid sm:grid-cols-2 gap-3">
        {clients.map((c) => (
          <Card key={c.id} className="flex items-center gap-3 px-4 py-3">
            <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <ClientsIcon className="w-4.5 h-4.5" />
            </div>
            <span className="text-sm font-medium text-slate-900">{c.name}</span>
          </Card>
        ))}
      </div>
    </div>
  )
}
