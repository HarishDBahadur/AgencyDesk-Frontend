import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { Comment, FileRecord, Task, TaskStatus, TimeEntry } from '../lib/types'
import { useWorkspace } from '../components/useWorkspace'
import { Badge, Button, Card, PRIORITY_TONE, STATUS_TONE, inputClass } from '../components/ui'
import { BackIcon, ClockIcon, FileIcon } from '../components/icons'

const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'in_review', 'done']

const APPROVAL_TONE: Record<string, 'slate' | 'green' | 'amber'> = {
  pending: 'slate',
  approved: 'green',
  needs_changes: 'amber',
}

export function TaskDetailPage() {
  const { agencyId, agency } = useWorkspace()
  const { projectId, taskId } = useParams()
  const [task, setTask] = useState<Task | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [files, setFiles] = useState<FileRecord[]>([])
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [commentBody, setCommentBody] = useState('')
  const [timeMinutes, setTimeMinutes] = useState('')
  const [timeNote, setTimeNote] = useState('')
  const [uploadIsInternal, setUploadIsInternal] = useState(false)

  const isClient = agency.role === 'client_user'
  const isStaff = !isClient

  async function load() {
    const [t, c, f] = await Promise.all([
      api.get<Task>(`/agencies/${agencyId}/tasks/${taskId}`),
      api.get<Comment[]>(`/agencies/${agencyId}/tasks/${taskId}/comments`),
      api.get<FileRecord[]>(`/agencies/${agencyId}/tasks/${taskId}/files`),
    ])
    setTask(t)
    setComments(c)
    setFiles(f)
    if (isStaff) {
      setTimeEntries(await api.get<TimeEntry[]>(`/agencies/${agencyId}/tasks/${taskId}/time-entries`))
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agencyId, taskId])

  async function updateStatus(status: TaskStatus) {
    await api.patch(`/agencies/${agencyId}/tasks/${taskId}`, { status })
    load()
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault()
    await api.post(`/agencies/${agencyId}/tasks/${taskId}/comments`, { body: commentBody })
    setCommentBody('')
    load()
  }

  async function submitTime(e: React.FormEvent) {
    e.preventDefault()
    await api.post(`/agencies/${agencyId}/tasks/${taskId}/time-entries`, {
      duration_minutes: Number(timeMinutes),
      note: timeNote || null,
      date: new Date().toISOString().slice(0, 10),
    })
    setTimeMinutes('')
    setTimeNote('')
    load()
  }

  async function uploadFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const form = new FormData()
    form.append('upload', file)
    form.append('is_internal', String(uploadIsInternal))
    await api.postForm(`/agencies/${agencyId}/tasks/${taskId}/files`, form)
    e.target.value = ''
    load()
  }

  async function setApproval(fileId: string, approval_status: string) {
    await api.patch(`/agencies/${agencyId}/tasks/${taskId}/files/${fileId}`, { approval_status })
    load()
  }

  if (!task) return <div className="text-slate-400 text-sm">Loading…</div>

  return (
    <div>
      <Link
        to={`/a/${agencyId}/projects/${projectId}`}
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 mb-4"
      >
        <BackIcon className="w-4 h-4" />
        Back to board
      </Link>

      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{task.title}</h1>
          {task.description && <p className="text-sm text-slate-500 mt-2 max-w-2xl">{task.description}</p>}
          <div className="flex items-center gap-1.5 mt-3">
            <Badge tone={PRIORITY_TONE[task.priority]}>{task.priority}</Badge>
            <Badge tone={STATUS_TONE[task.status]}>{task.status.replace('_', ' ')}</Badge>
            {task.is_internal && <Badge tone="amber">Internal</Badge>}
          </div>
        </div>
        {isStaff && (
          <div className="w-44 shrink-0">
            <select value={task.status} onChange={(e) => updateStatus(e.target.value as TaskStatus)} className={inputClass}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Comments</h2>
            <div className="space-y-2 mb-3">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className={`text-sm rounded-lg px-3.5 py-2.5 border ${
                    c.is_system ? 'bg-slate-50 border-slate-200 text-slate-500 italic' : 'bg-white border-slate-200 shadow-sm shadow-slate-200/50'
                  }`}
                >
                  {c.body}
                  {c.is_internal && !c.is_system && <Badge tone="amber" className="ml-2">Internal</Badge>}
                </div>
              ))}
              {comments.length === 0 && <p className="text-sm text-slate-400">No comments yet.</p>}
            </div>
            <form onSubmit={submitComment} className="flex gap-2">
              <input
                required
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Add a comment…"
                className={inputClass}
              />
              <Button type="submit" className="shrink-0">
                Send
              </Button>
            </form>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Files</h2>
            <div className="space-y-2 mb-3">
              {files.map((f) => (
                <Card key={f.id} className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                  <a
                    href={`/api/agencies/${agencyId}/tasks/${taskId}/files/${f.id}/download`}
                    className="flex items-center gap-2 text-slate-900 hover:text-indigo-600 min-w-0"
                  >
                    <FileIcon className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{f.filename}</span>
                  </a>
                  <div className="flex items-center gap-2 shrink-0">
                    {f.is_internal && <Badge tone="amber">Internal</Badge>}
                    {isClient ? (
                      <select
                        value={f.approval_status ?? ''}
                        onChange={(e) => setApproval(f.id, e.target.value)}
                        className="text-xs rounded-md border border-slate-300 px-1.5 py-1"
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="needs_changes">Needs changes</option>
                      </select>
                    ) : (
                      f.approval_status && <Badge tone={APPROVAL_TONE[f.approval_status]}>{f.approval_status.replace('_', ' ')}</Badge>
                    )}
                  </div>
                </Card>
              ))}
              {files.length === 0 && <p className="text-sm text-slate-400">No files yet.</p>}
            </div>
            {isStaff && (
              <div className="flex items-center gap-3">
                <input type="file" onChange={uploadFile} className="text-sm text-slate-600" />
                <label className="flex items-center gap-1.5 text-sm text-slate-700">
                  <input type="checkbox" checked={uploadIsInternal} onChange={(e) => setUploadIsInternal(e.target.checked)} />
                  Internal
                </label>
              </div>
            )}
          </section>
        </div>

        {isStaff && (
          <Card className="p-4 h-fit">
            <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <ClockIcon className="w-4 h-4 text-slate-400" />
              Time entries
            </h2>
            <ul className="space-y-1.5 mb-3 text-sm">
              {timeEntries.map((te) => (
                <li key={te.id} className="flex justify-between gap-2">
                  <span className="truncate text-slate-700">{te.note || '—'}</span>
                  <span className="text-slate-400 shrink-0">{te.duration_minutes}m</span>
                </li>
              ))}
              {timeEntries.length === 0 && <p className="text-slate-400">No time logged.</p>}
            </ul>
            <form onSubmit={submitTime} className="space-y-2">
              <input
                required
                type="number"
                min={1}
                placeholder="Minutes"
                value={timeMinutes}
                onChange={(e) => setTimeMinutes(e.target.value)}
                className={inputClass}
              />
              <input placeholder="Note" value={timeNote} onChange={(e) => setTimeNote(e.target.value)} className={inputClass} />
              <Button type="submit" className="w-full">
                Log time
              </Button>
            </form>
          </Card>
        )}
      </div>
    </div>
  )
}
