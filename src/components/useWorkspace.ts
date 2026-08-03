import { useOutletContext } from 'react-router-dom'
import type { MyAgency } from '../lib/types'

interface WorkspaceContext {
  agency: MyAgency
  agencyId: string
  isStaff: boolean
}

export function useWorkspace() {
  return useOutletContext<WorkspaceContext>()
}
