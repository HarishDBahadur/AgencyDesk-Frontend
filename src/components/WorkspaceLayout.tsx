import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { useCurrentAgency } from '../auth/useCurrentAgency'
import { Badge, ROLE_LABEL, ROLE_TONE } from './ui'
import { ClientsIcon, LogoutIcon, ProjectsIcon, SwitchIcon, TeamIcon } from './icons'

export function WorkspaceLayout() {
  const { me, agencies, logout } = useAuth()
  const { agency, agencyId } = useCurrentAgency()
  const navigate = useNavigate()
  const location = useLocation()

  if (!agency) {
    return <div className="min-h-screen flex items-center justify-center text-slate-400 text-sm">Loading workspace…</div>
  }

  const isStaff = agency.role === 'agency_admin' || agency.role === 'agency_member'

  const navItems = [
    { to: `/a/${agencyId}/projects`, label: 'Projects', icon: ProjectsIcon, match: 'projects' },
    ...(agency.role === 'agency_admin'
      ? [
          { to: `/a/${agencyId}/clients`, label: 'Clients', icon: ClientsIcon, match: 'clients' },
          { to: `/a/${agencyId}/team`, label: 'Team', icon: TeamIcon, match: 'team' },
        ]
      : []),
  ]

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col">
        <div className="h-16 flex items-center px-5 border-b border-slate-200">
          <span className="font-semibold text-slate-900 tracking-tight">AgencyDesk</span>
        </div>

        <div className="px-5 py-4 border-b border-slate-100">
          <p className="text-sm font-medium text-slate-900 truncate">{agency.agency_name}</p>
          <Badge tone={ROLE_TONE[agency.role]} className="mt-1.5">
            {ROLE_LABEL[agency.role]}
          </Badge>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = location.pathname.includes(`/${item.match}`)
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="px-3 py-4 border-t border-slate-100 space-y-1">
          {agencies.length > 1 && (
            <button
              onClick={() => navigate('/agencies')}
              className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              <SwitchIcon className="w-4.5 h-4.5" />
              Switch workspace
            </button>
          )}
          <div className="px-3 py-1 text-xs text-slate-400 truncate">{me?.email}</div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          >
            <LogoutIcon className="w-4.5 h-4.5" />
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 px-8 py-8">
        <div className="max-w-6xl mx-auto">
          <Outlet context={{ agency, agencyId, isStaff }} />
        </div>
      </main>
    </div>
  )
}
