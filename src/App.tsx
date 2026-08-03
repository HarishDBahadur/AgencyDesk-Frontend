import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import { RequireAuth } from './components/RequireAuth'
import { WorkspaceLayout } from './components/WorkspaceLayout'
import { LoginPage } from './pages/LoginPage'
import { RegisterAgencyPage } from './pages/RegisterAgencyPage'
import { AcceptInvitePage } from './pages/AcceptInvitePage'
import { AgencyPickerPage } from './pages/AgencyPickerPage'
import { ProjectsListPage } from './pages/ProjectsListPage'
import { ProjectBoardPage } from './pages/ProjectBoardPage'
import { TaskDetailPage } from './pages/TaskDetailPage'
import { ClientsPage } from './pages/ClientsPage'
import { TeamPage } from './pages/TeamPage'

function Home() {
  const { me, loading } = useAuth()
  if (loading) return null
  return <Navigate to={me ? '/agencies' : '/login'} replace />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterAgencyPage />} />
      <Route path="/invite/accept" element={<AcceptInvitePage />} />

      <Route
        path="/agencies"
        element={
          <RequireAuth>
            <AgencyPickerPage />
          </RequireAuth>
        }
      />

      <Route
        path="/a/:agencyId"
        element={
          <RequireAuth>
            <WorkspaceLayout />
          </RequireAuth>
        }
      >
        <Route path="projects" element={<ProjectsListPage />} />
        <Route path="projects/:projectId" element={<ProjectBoardPage />} />
        <Route path="projects/:projectId/tasks/:taskId" element={<TaskDetailPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="team" element={<TeamPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
