// src/components/maintenance/maintenance.queries.ts (< 350 lines | AEG-042)
import type { MaintenanceTicketSla } from './MaintenanceSlaPanel';

export async function fetchMaintenanceSlaTickets(
  endpoint = '/api/maintenance/sla'
): Promise<readonly MaintenanceTicketSla[]> {
  const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`MAINTENANCE_QUERY_ERR:HTTP_${res.status}`);
  }
  const data = (await res.json()) as { tickets?: MaintenanceTicketSla[] };
  return Object.freeze(data.tickets ?? []);
}
