export interface MESH_TOPOLOGYNode {
  id: string;
  seatCode: string;
  name: string;
  role: 'MD' | 'DIRECTOR' | 'MANAGER' | 'ASSISTANT_MANAGER' | 'SUPERVISOR';
  floor: number;
  health: 'healthy' | 'degraded' | 'offline';
}

export const MESH_TOPOLOGY_SAMPLE_NODES: MESH_TOPOLOGYNode[] = [
  {
    id: 'md-01',
    seatCode: 'MD-01',
    name: 'Arslan Malik',
    role: 'MD',
    floor: 13,
    health: 'healthy',
  },
  {
    id: 'dir-04',
    seatCode: 'DIR-04',
    name: 'AI Zoe (COO)',
    role: 'DIRECTOR',
    floor: 12,
    health: 'healthy',
  },
  {
    id: 'sup-co',
    seatCode: 'SUP-04-2-01-3',
    name: 'Kareem (Co-Broking A2A AI)',
    role: 'SUPERVISOR',
    floor: 4,
    health: 'healthy',
  },
  {
    id: 'sup-xml',
    seatCode: 'SUP-06-1-02-1',
    name: 'Tariq (Portal XML Supervisor)',
    role: 'SUPERVISOR',
    floor: 6,
    health: 'healthy',
  },
];

export function filterNodesByFloor(nodes: MESH_TOPOLOGYNode[], floor: number | 'ALL'): MESH_TOPOLOGYNode[] {
  if (floor === 'ALL') return nodes;
  return nodes.filter(n => n.floor === floor);
}
