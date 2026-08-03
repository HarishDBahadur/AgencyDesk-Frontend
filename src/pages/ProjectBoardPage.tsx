import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { Dashboard, Membership, Project, ProjectMember, Task, TaskPriority, TaskStatus } from '../lib/types'
import { useWorkspace } from '../components/useWorkspace'
import { Badge, Button, Card, EmptyState, Modal, PRIORITY_TONE, inputClass } from '../components/ui'
import { ClockIcon, PlusIcon, TeamIcon } from '../components/icons'

const STATUS_COLUMNS: { key: TaskStatus; label: string }[] = [
  { key: 'todo', label: 'To do' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'in_review', label: 'In review' },
  { key: 'done', label: 'Done' },
]

export function ProjectBoardPage() {
  const { agencyId, isStaff, agency } = useWorkspace()
  const { projectId } = useParams()
  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)
  const [members, setMembers] = useState<Membership[]>([])
  const [projectMembers, setProjectMembers] = useState<ProjectMember[]>([])
  const [showForm, setShowForm] = useState(false)
  const [showTeam, setShowTeam] = useState(false)
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [isInternal, setIsInternal] = useState(false)

  async function load() {
    const [proj, taskList, dash] = await Promise.all([
      api.get<Project>(`/agencies/${agencyId}/projects/${projectId}`),
      api.get<Task[]>(`/agencies/${agencyId}/projects/${projectId}/tasks`),
      api.get<Dashboard>(`/agencies/${agencyId}/projects/${projectId}/dashboard`),
    ])
    setProject(proj)
    setTasks(taskList)
    setDashboard(dash)
    if (agency.role === 'agency_admin') {
      const [mem, projMem] = await Promise.all([
        api.get<Membership[]>(`/agencies/${agencyId}/members`),
        api.get<ProjectMember[]>(`/agencies/${agencyId}/projects/${projectId}/members`),
      ])
      setMembers(mem)
      setProjectMembers(projMem)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agencyId, projectId])

  async function createTask(e: React.FormEvent) {
    e.preventDefault()
    await api.post(`/agencies/${agencyId}/projects/${projectId}/tasks`, { title, priority, is_internal: isInternal })
    setTitle('')
    setIsInternal(false)
    setPriority('medium')
    setShowForm(false)
    load()
  }

  async function assignMember(userId: string) {
    await api.post(`/agencies/${agencyId}/projects/${projectId}/members`, { user_id: userId })
    load()
  }

  async function unassignMember(userId: string) {
    await api.delete(`/agencies/${agencyId}/projects/${projectId}/members/${userId}`)
    load()
  }

  if (!project || !dashboard) return <div className="text-slate-400 text-sm">Loading…</div>

  const assignedUserIds = new Set(projectMembers.map((m) => m.user_id))
  const availableMembers = members.filter((m) => m.role === 'agency_member' && !assignedUserIds.has(m.user_id))

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{project.name}</h1>
          {project.description && <p className="text-sm text-slate-500 mt-1 max-w-2xl">{project.description}</p>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {agency.role === 'agency_admin' && (
            <Button variant="secondary" onClick={() => setShowTeam(true)}>
              <TeamIcon className="w-4 h-4" />
              Team
            </Button>
          )}
          {isStaff && (
            <Button onClick={() => setShowForm(true)}>
              <PlusIcon className="w-4 h-4" />
              New task
            </Button>
          )}
        </div>
      </div>

      <Card className="flex items-center gap-2 px-5 py-3 mb-6 text-sm text-slate-600 w-fit">
        <ClockIcon className="w-4 h-4 text-slate-400" />
        <span className="font-semibold text-slate-900">{dashboard.total_hours_logged}</span>
        hours logged
      </Card>

      {showForm && (
        <Modal title="New task" onClose={() => setShowForm(false)}>
          <form onSubmit={createTask} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input autoFocus required value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className={inputClass}>
                {(['low', 'medium', 'high', 'urgent'] as TaskPriority[]).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} />
              Internal (agency-only, hidden from the client)
            </label>
            <Button type="submit" className="w-full">
              Create task
            </Button>
          </form>
        </Modal>
      )}

      {tasks.length === 0 ? (
        <EmptyState title="No tasks yet" hint={isStaff ? 'Create the first task on this board.' : undefined} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {STATUS_COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key)
            return (
              <div key={col.key}>
                <div className="flex items-center justify-between mb-2 px-1">
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{col.label}</h2>
                  <span className="text-xs text-slate-400">{colTasks.length}</span>
                </div>
                <div className="space-y-2 min-h-[2rem]">
                  {colTasks.map((t) => (
                    <Link key={t.id} to={`/a/${agencyId}/projects/${projectId}/tasks/${t.id}`}>
                      <Card className="p-3 hover:border-indigo-300 hover:shadow-md transition-all">
                        <p className="text-sm font-medium text-slate-900 mb-2">{t.title}</p>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Badge tone={PRIORITY_TONE[t.priority]}>{t.priority}</Badge>
                          {t.is_internal && <Badge tone="amber">Internal</Badge>}
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showTeam && (
        <Modal title="Project team" onClose={() => setShowTeam(false)}>
          <ul className="mb-4 space-y-2">
            {projectMembers.map((pm) => {
              const m = members.find((x) => x.user_id === pm.user_id)
              return (
                <li key={pm.id} className="flex items-center justify-between text-sm gap-2">
                  <span className="truncate">{m ? m.user_name : pm.user_id}</span>
                  <button onClick={() => unassignMember(pm.user_id)} className="text-red-600 hover:underline text-xs shrink-0">
                    Remove
                  </button>
                </li>
              )
            })}
            {projectMembers.length === 0 && <li className="text-sm text-slate-400">No one assigned yet.</li>}
          </ul>
          {availableMembers.length > 0 ? (
            <select onChange={(e) => e.target.value && assignMember(e.target.value)} defaultValue="" className={inputClass}>
              <option value="">Assign a team member…</option>
              {availableMembers.map((m) => (
                <option key={m.user_id} value={m.user_id}>
                  {m.user_name}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-sm text-slate-400">Every agency_member is already assigned.</p>
          )}
        </Modal>
      )}
    </div>
  )
}
