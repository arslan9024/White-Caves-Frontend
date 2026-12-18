import {
  LayoutDashboard,
  Users,
  Building2,
  UserCog,
  DollarSign,
  Bot,
  BarChart3,
  Settings,
  Home,
  Search,
  Heart,
  FileText,
  MessageSquare,
  Calendar,
  Shield,
  Briefcase,
  TrendingUp,
  Inbox,
  Bell,
  Database,
  Workflow,
  Zap,
  GitMerge,
} from 'lucide-react';

export const DEPARTMENTS = {
  operations: {
    id: 'operations',
    name: 'Operations',
    color: '#3B82F6',
    icon: Workflow,
    description: 'Inventory, availability, and daily operations',
  },
  sales: {
    id: 'sales',
    name: 'Sales',
    color: '#EC4899',
    icon: TrendingUp,
    description: 'Lead management and sales pipeline',
  },
  communications: {
    id: 'communications',
    name: 'Communications',
    color: '#25D366',
    icon: MessageSquare,
    description: 'WhatsApp, email, and customer contact',
  },
  finance: {
    id: 'finance',
    name: 'Finance',
    color: '#F59E0B',
    icon: DollarSign,
    description: 'Payments, commissions, and accounting',
  },
  marketing: {
    id: 'marketing',
    name: 'Marketing',
    color: '#8B5CF6',
    icon: Zap,
    description: 'Campaigns, content, and brand management',
  },
  executive: {
    id: 'executive',
    name: 'Executive',
    color: '#EF4444',
    icon: Briefcase,
    description: 'Strategic decisions and company oversight',
  },
  compliance: {
    id: 'compliance',
    name: 'Compliance',
    color: '#059669',
    icon: Shield,
    description: 'KYC, AML, and regulatory compliance',
  },
  technology: {
    id: 'technology',
    name: 'Technology',
    color: '#6366F1',
    icon: Database,
    description: 'System health, APIs, and infrastructure',
  },
  intelligence: {
    id: 'intelligence',
    name: 'Intelligence',
    color: '#0EA5E9',
    icon: BarChart3,
    description: 'Market research and competitive analysis',
  },
  legal: {
    id: 'legal',
    name: 'Legal',
    color: '#64748B',
    icon: FileText,
    description: 'Contracts, Ejari, and legal documentation',
  },
};

import { AI_ASSISTANTS } from './navigationMap.assistants';
export { AI_ASSISTANTS };
export const MAIN_NAVIGATION = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/crm',
    workspace: 'executive',
    roles: ['md', 'owner', 'agent'],
    children: [],
  },
  {
    id: 'leads',
    label: 'Leads',
    icon: Users,
    path: '/crm?tab=leads',
    workspace: 'leads',
    roles: ['md', 'owner', 'agent'],
    assistants: ['clara', 'hunter'],
    children: [
      { id: 'all-leads', label: 'All Leads', path: '/crm?tab=leads' },
      { id: 'pipeline', label: 'Pipeline', path: '/crm?tab=pipeline' },
      { id: 'sources', label: 'Sources', path: '/crm?tab=sources' },
      {
        id: 'lead-dedupe',
        label: 'Lead Dedupe & Quarantine',
        path: '/crm/leads/dedupe',
        icon: GitMerge,
        roles: ['owner', 'admin', 'manager', 'managing_director'],
      },
    ],
  },
  {
    id: 'properties',
    label: 'Properties',
    icon: Building2,
    path: '/crm?tab=properties',
    workspace: 'properties',
    roles: ['md', 'owner', 'agent', 'seller'],
    assistants: ['mary', 'daisy', 'olivia'],
    children: [
      { id: 'inventory', label: 'Inventory', path: '/crm?tab=inventory' },
      { id: 'featured', label: 'Featured', path: '/crm?tab=featured' },
      { id: 'areas', label: 'Areas', path: '/crm?tab=areas' },
    ],
  },
  {
    id: 'agents',
    label: 'Agents',
    icon: UserCog,
    path: '/crm?tab=agents',
    workspace: 'agents',
    roles: ['md', 'owner'],
    assistants: ['nancy'],
    children: [
      { id: 'team', label: 'Team', path: '/crm?tab=team' },
      { id: 'performance', label: 'Performance', path: '/crm?tab=performance' },
      { id: 'assignments', label: 'Assignments', path: '/crm?tab=assignments' },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: DollarSign,
    path: '/crm?tab=finance',
    workspace: 'finance',
    roles: ['md', 'owner'],
    assistants: ['theodora', 'penny', 'quinn'],
    children: [
      { id: 'overview', label: 'Overview', path: '/crm?tab=finance' },
      { id: 'commissions', label: 'Commissions', path: '/crm?tab=commissions' },
      { id: 'payments', label: 'Payments', path: '/crm?tab=payments' },
    ],
  },
  {
    id: 'ai-command',
    label: 'AI Command',
    icon: Bot,
    path: '/crm?tab=ai-command',
    workspace: 'ai-command',
    roles: ['md', 'owner'],
    children: [],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    path: '/crm?tab=analytics',
    workspace: 'analytics',
    roles: ['md', 'owner'],
    assistants: ['sage'],
    children: [],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    path: '/crm?tab=settings',
    workspace: 'settings',
    roles: ['md', 'owner'],
    children: [],
  },
];

export const PUBLIC_NAVIGATION = [
  { id: 'home', label: 'Home', icon: Home, path: '/' },
  { id: 'properties', label: 'Properties', icon: Building2, path: '/properties' },
  { id: 'search', label: 'Search', icon: Search, path: '/search' },
  { id: 'favorites', label: 'Favorites', icon: Heart, path: '/favorites' },
];

export const getNavigationByRole = (role: string) => {
  return MAIN_NAVIGATION.filter(item => item.roles.includes(role));
};

export const getAssistantsByDepartment = (departmentId: string) => {
  return Object.values(AI_ASSISTANTS).filter(a => a.department === departmentId);
};

export const getDepartmentById = (departmentId: string) => {
  return (DEPARTMENTS as Record<string, any>)[departmentId] || null;
};

export const getAssistantById = (assistantId: string) => {
  return (AI_ASSISTANTS as Record<string, any>)[assistantId] || null;
};

export default {
  DEPARTMENTS,
  AI_ASSISTANTS,
  MAIN_NAVIGATION,
  PUBLIC_NAVIGATION,
  getNavigationByRole,
  getAssistantsByDepartment,
  getDepartmentById,
  getAssistantById,
};
