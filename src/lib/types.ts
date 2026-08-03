export type Role = 'agency_admin' | 'agency_member' | 'client_user'

export interface MyAgency {
  agency_id: string
  agency_name: string
  agency_slug: string
  role: Role
  client_id: string | null
}

export interface Client {
  id: string
  agency_id: string
  name: string
  created_at: string
}

export interface Project {
  id: string
  agency_id: string
  client_id: string
  name: string
  description: string | null
  created_at: string
}

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Task {
  id: string
  project_id: string
  agency_id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  assignee_id: string | null
  due_date: string | null
  is_internal: boolean
  created_at: string
  updated_at: string
}

export interface Comment {
  id: string
  task_id: string
  author_user_id: string | null
  body: string
  is_internal: boolean
  is_system: boolean
  created_at: string
}

export type ApprovalStatus = 'pending' | 'approved' | 'needs_changes'

export interface FileRecord {
  id: string
  task_id: string
  uploaded_by_user_id: string
  filename: string
  is_internal: boolean
  approval_status: ApprovalStatus | null
  created_at: string
}

export interface TimeEntry {
  id: string
  task_id: string
  user_id: string
  duration_minutes: number
  note: string | null
  date: string
  created_at: string
}

export interface Dashboard {
  task_counts_by_status: Record<string, number>
  total_hours_logged: number
}

export interface Invite {
  id: string
  email: string
  role: Role
  status: string
  token: string
  expires_at: string
  created_at: string
}

export interface Membership {
  id: string
  user_id: string
  user_email: string
  user_name: string
  agency_id: string
  role: Role
  client_id: string | null
  status: string
  created_at: string
}

export interface ProjectMember {
  id: string
  project_id: string
  user_id: string
  created_at: string
}

export interface Me {
  id: string
  email: string
  name: string
}
