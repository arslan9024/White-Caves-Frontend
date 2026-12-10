// FILE: src/components/dashboard/ExecutiveAIVSCodeSidebar/RightSidebarSanctumTree.data.ts

interface TaskNode {
  id: string;
  label: string;
  route: string;
}

interface SupervisorNode {
  id: string;
  code: string;
  name: string;
  tasks: TaskNode[];
}

interface AssistantManagerNode {
  id: string;
  code: string;
  name: string;
  supervisors: SupervisorNode[];
}

interface ManagerNode {
  id: string;
  code: string;
  name: string;
  tasks?: TaskNode[];
  assistantManagers: AssistantManagerNode[];
}

interface DirectorNode {
  id: string;
  code: string;
  name: string;
  tasks?: TaskNode[];
  managers: ManagerNode[];
}

interface DepartmentNode {
  id: string;
  name: string;
  directors: DirectorNode[];
}

export const SANCTUM_HIERARCHY: DepartmentNode[] = [
  {
    id: 'dept-cx',
    name: 'Customer Experience & WhatsApp',
    directors: [
      {
        id: 'dir-04',
        code: 'DIR-04',
        name: 'Director of Omnichannel CX',
        tasks: [
          {
            id: 'dir-04-audit',
            label: 'CX SLA & Escalation Review',
            route: '/aicc-sanctum?tab=watchdog',
          },
        ],
        managers: [
          {
            id: 'mgr-04-1',
            code: 'MGR-04-1',
            name: 'WhatsApp Operations Manager',
            tasks: [
              {
                id: 'mgr-04-1-gov',
                label: 'Channel Token Governor',
                route: '/aicc-sanctum?tab=guardrails',
              },
            ],
            assistantManagers: [
              {
                id: 'amgr-04-1-01',
                code: 'AMGR-04-1-01',
                name: 'Assistant Manager — Inbound & Broadcast',
                supervisors: [
                  {
                    id: 'sup-linda',
                    code: 'SUP-04-1-01-1',
                    name: 'Linda AI (WhatsApp Desk)',
                    tasks: [
                      {
                        id: 'linda-chats',
                        label: 'Active Chats',
                        route: '/server-status/linda-nina/inbox3',
                      },
                      {
                        id: 'linda-approval',
                        label: 'Pending Approval',
                        route: '/server-status/linda-nina/md-approvals',
                      },
                      {
                        id: 'linda-viewings',
                        label: 'Viewings Calendar',
                        route: '/server-status/linda-nina/viewings',
                      },
                      {
                        id: 'linda-guardrails',
                        label: 'Guardrails & Privacy',
                        route: '/server-status/linda-nina/pillars',
                      },
                    ],
                  },
                  {
                    id: 'sup-nina',
                    code: 'SUP-04-1-01-2',
                    name: 'Nina AI (Outbound & Landlord)',
                    tasks: [
                      {
                        id: 'nina-broadcast',
                        label: 'Landlord Broadcasts',
                        route: '/dashboard/aiams/nina',
                      },
                      {
                        id: 'nina-campaigns',
                        label: 'Renewal Campaigns',
                        route: '/dashboard/aiams/nina',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'dept-leasing',
    name: 'Leasing & Inventory Ops',
    directors: [
      {
        id: 'dir-02',
        code: 'DIR-02',
        name: 'Director of Leasing & Assets',
        managers: [
          {
            id: 'mgr-02-1',
            code: 'MGR-02-1',
            name: 'DH2 Portfolio Manager',
            assistantManagers: [
              {
                id: 'amgr-02-1-01',
                code: 'AMGR-02-1-01',
                name: 'Assistant Manager — Inventory & Ejari',
                supervisors: [
                  {
                    id: 'sup-daisy',
                    code: 'SUP-02-1-01-1',
                    name: 'Daisy AI (Leasing)',
                    tasks: [
                      {
                        id: 'daisy-cockpit',
                        label: 'Leasing Cockpit',
                        route: '/dashboard/leasing-cockpit',
                      },
                      {
                        id: 'daisy-units',
                        label: 'DH2 Unit Matching',
                        route: '/dashboard/leasing',
                      },
                    ],
                  },
                  {
                    id: 'sup-mary',
                    code: 'SUP-02-1-01-2',
                    name: 'Mary AI (Inventory)',
                    tasks: [
                      {
                        id: 'mary-grid',
                        label: '9,378+ Inventory Grid',
                        route: '/dashboard/inventory',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
