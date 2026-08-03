import { useParams } from 'react-router-dom'
import { useAuth } from './AuthContext'

/** Resolves the :agencyId route param against the caller's own memberships -
 * this is purely a UI convenience lookup; the backend re-resolves role from
 * the database independently on every request and is the real enforcement. */
export function useCurrentAgency() {
  const { agencyId } = useParams()
  const { agencies } = useAuth()
  const agency = agencies.find((a) => a.agency_id === agencyId) ?? null
  return { agency, agencyId: agencyId ?? '' }
}
