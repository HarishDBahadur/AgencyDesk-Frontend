import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { Client, Project } from '../lib/types'
import { useWorkspace } from '../components/useWorkspace'
import { Button, Card, EmptyState, Modal, inputClass } from '../components/ui'
import { PlusIcon } from '../components/icons'

export function ProjectsListPage() {
  const { agencyId, isStaff } = useWorkspace()
  const [projects, setProjects] = useState<Project[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [clientId, setClientId] = useState('')
  const [description, setDescription] = useState('')

  async function load() {
    const [p, c] = await Promise.all([
      api.get<Project[]>(`/agencies/${agencyId}/projects`),
      isStaff ? api.get<Client[]>(`/agencies/${agencyId}/clients`) : Promise.resolve([]),
    ])
    setProjects(p)
    setClients(c)
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agencyId])

  async function createProject(e: React.FormEvent) {
    e.preventDefault()
    await api.post(`/agencies/${agencyId}/projects`, { name, client_id: clientId, description: description || null })
    setName('')
    setDescription('')
    setClientId('')
    setShowForm(false)
    load()
  }

  function clientName(id: string) {
    return clients.find((c) => c.id === id)?.name ?? '—'
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500 mt-0.5">Everything your workspace is currently working on.</p>
        </div>
        {isStaff && (
          <Button onClick={() => setShowForm(true)}>
            <PlusIcon className="w-4 h-4" />
            New project
          </Button>
        )}
      </div>

      {showForm && (
        <Modal title="New project" onClose={() => setShowForm(false)}>
          <form onSubmit={createProject} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
              <input autoFocus required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Client</label>
              <select required value={clientId} onChange={(e) => setClientId(e.target.value)} className={inputClass}>
                <option value="">Select a client…</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} rows={3} />
            </div>
            <Button type="submit" className="w-full">
              Create project
            </Button>
          </form>
        </Modal>
      )}

      {!loading && projects.length === 0 && (
        <EmptyState title="No projects yet" hint={isStaff ? 'Create your first project to get started.' : 'Nothing here yet.'} />
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {projects.map((p) => (
          <Link key={p.id} to={`/a/${agencyId}/projects/${p.id}`}>
            <Card className="p-5 h-full hover:border-indigo-300 hover:shadow-md transition-all">
              <div className="font-medium text-slate-900">{p.name}</div>
              {isStaff && <div className="text-xs text-slate-400 mt-0.5">{clientName(p.client_id)}</div>}
              {p.description && <p className="text-sm text-slate-500 mt-2 line-clamp-2">{p.description}</p>}
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
