import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { Client, Invite, Membership, Role } from '../lib/types'
import { useWorkspace } from '../components/useWorkspace'
import { Badge, Button, Card, EmptyState, ROLE_LABEL, ROLE_TONE, inputClass } from '../components/ui'

export function TeamPage() {
  const { agencyId } = useWorkspace()
  const [members, setMembers] = useState<Membership[]>([])
  const [invites, setInvites] = useState<Invite[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('agency_member')
  const [clientId, setClientId] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  async function load() {
    const [m, i, c] = await Promise.all([
      api.get<Membership[]>(`/agencies/${agencyId}/members`),
      api.get<Invite[]>(`/agencies/${agencyId}/invites`),
      api.get<Client[]>(`/agencies/${agencyId}/clients`),
    ])
    setMembers(m)
    setInvites(i)
    setClients(c)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agencyId])

  async function sendInvite(e: React.FormEvent) {
    e.preventDefault()
    await api.post(`/agencies/${agencyId}/invites`, {
      email,
      role,
      client_id: role === 'client_user' ? clientId : undefined,
    })
    setEmail('')
    load()
  }

  async function revoke(inviteId: string) {
    await api.delete(`/agencies/${agencyId}/invites/${inviteId}`)
    load()
  }

  async function removeMember(userId: string) {
    if (!confirm('Remove this person from the agency? Their assigned tasks will be unassigned.')) return
    await api.delete(`/agencies/${agencyId}/members/${userId}`)
    load()
  }

  function inviteLink(token: string) {
    return `${window.location.origin}/invite/accept?token=${token}`
  }

  async function copyLink(invite: Invite) {
    await navigator.clipboard.writeText(inviteLink(invite.token))
    setCopiedId(invite.id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  const pendingInvites = invites.filter((i) => i.status === 'pending')

  return (
    <div className="space-y-10 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 mb-1">Team</h1>
        <p className="text-sm text-slate-500 mb-4">Everyone with access to this agency, across every role.</p>
        <div className="grid gap-2">
          {members.map((m) => (
            <Card key={m.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <span className="text-sm font-medium text-slate-900">{m.user_name}</span>{' '}
                <span className="text-sm text-slate-400">{m.user_email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone={ROLE_TONE[m.role]}>{ROLE_LABEL[m.role]}</Badge>
                {m.role !== 'agency_admin' && (
                  <button onClick={() => removeMember(m.user_id)} className="text-red-600 hover:underline text-xs">
                    Remove
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-8">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Invite someone</h2>
          <Card className="p-4 space-y-3">
            <form onSubmit={sendInvite} className="space-y-3">
              <input
                required
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
              <select value={role} onChange={(e) => setRole(e.target.value as Role)} className={inputClass}>
                <option value="agency_member">Team member (agency_member)</option>
                <option value="agency_admin">Admin (agency_admin)</option>
                <option value="client_user">Client (client_user)</option>
              </select>
              {role === 'client_user' && (
                <select required value={clientId} onChange={(e) => setClientId(e.target.value)} className={inputClass}>
                  <option value="">Which client?</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
              <Button type="submit" className="w-full">
                Send invite
              </Button>
            </form>
          </Card>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Pending invites</h2>
          {pendingInvites.length === 0 ? (
            <EmptyState title="No pending invites" />
          ) : (
            <div className="grid gap-2">
              {pendingInvites.map((i) => (
                <Card key={i.id} className="flex items-center justify-between px-4 py-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">{i.email}</div>
                    <Badge tone={ROLE_TONE[i.role]} className="mt-1">
                      {ROLE_LABEL[i.role]}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button onClick={() => copyLink(i)} className="text-slate-600 hover:underline text-xs">
                      {copiedId === i.id ? 'Copied!' : 'Copy link'}
                    </button>
                    <button onClick={() => revoke(i.id)} className="text-red-600 hover:underline text-xs">
                      Revoke
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
