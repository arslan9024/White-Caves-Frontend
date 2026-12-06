import { useState, useCallback, useMemo } from 'react';
import {
  CORPORATE_DEPARTMENTS_12,
  SUPERVISORS_108,
} from '../../../data/assistants108Registry.data';

export type ActivityTab =
  | 'overview'
  | 'departments'
  | 'employees'
  | 'aiams'
  | 'tasks'
  | 'leaderboard'
  | 'REproperties'
  | 'deals'
  | 'customers'
  | 'documents'
  | 'relationships'
  | 'erms'
  | 'roles'
  | 'profile'
  | 'landlord'
  | 'tenant'
  | 'broker'
  | 'linda'
  | 'mary'
  | 'inventory'
  | 'diana'
  | 'daisy'
  | 'leasing'
  | 'henry'
  | 'leasing-cockpit'
  | 'zoe'
  | 'ai-command'
  | 'audit'
  | 'governance'
  | 'commissions'
  | 'performance'
  | 'viewings'
  | 'analytics'
  | 'module'
  | 'dept-view'
  | 'explorer'
  | 'settings';

export interface UseExecutiveVSCodeSidebarProps {
  activeTab?: ActivityTab;
  onSelectTab?: (tab: ActivityTab) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function useExecutiveVSCodeSidebarLogic(props?: UseExecutiveVSCodeSidebarProps) {
  const [internalTab, setInternalTab] = useState<ActivityTab>('departments');
  const activeTab = props?.activeTab !== undefined ? props.activeTab : internalTab;
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = props?.isCollapsed !== undefined ? props.isCollapsed : internalCollapsed;
  const [width, setWidth] = useState(280);
  const [filterQuery, setFilterQuery] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    'md-hub': true,
    'dept-customer_experience': false,
    'dept-sales_operations': false,
  });
  const [activeItemKey, setActiveItemKey] = useState<string>('departments-hub');

  const toggleFolder = useCallback((folderKey: string) => {
    setExpandedFolders(prev => ({
      ...prev,
      [folderKey]: !prev[folderKey],
    }));
  }, []);

  const toggleCollapse = useCallback(() => {
    if (props?.onToggleCollapse) {
      props.onToggleCollapse();
    } else {
      setInternalCollapsed(prev => !prev);
    }
  }, [props]);

  const handleSelectTab = useCallback(
    (tab: ActivityTab, openDrawer = false) => {
      setInternalTab(tab);
      props?.onSelectTab?.(tab);
      if (openDrawer) {
        if (props?.onToggleCollapse && isCollapsed) {
          props.onToggleCollapse();
        } else {
          setInternalCollapsed(false);
        }
      }
    },
    [isCollapsed, props]
  );

  const handleToggleDrawerForTab = useCallback(
    (tab: ActivityTab) => {
      setInternalTab(tab);
      props?.onSelectTab?.(tab);
      if (props?.onToggleCollapse) {
        props.onToggleCollapse();
      } else {
        setInternalCollapsed(prev => !prev);
      }
    },
    [props]
  );

  // Resize handler
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const onMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = moveEvent.clientX;
      if (newWidth >= 220 && newWidth <= 480) {
        setWidth(newWidth);
      }
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }, []);

  // Departments hierarchy
  const departments = useMemo(() => {
    return CORPORATE_DEPARTMENTS_12.map(dept => {
      const supervisors = SUPERVISORS_108.filter(s => s.departmentId === dept.id);
      return {
        ...dept,
        supervisors,
      };
    });
  }, []);

  // Filtered departments
  const filteredDepartments = useMemo(() => {
    if (!filterQuery.trim()) return departments;
    const query = filterQuery.toLowerCase();
    return departments.filter(
      d =>
        d.name.toLowerCase().includes(query) ||
        d.id.toLowerCase().includes(query) ||
        (d.managerAi?.name || '').toLowerCase().includes(query)
    );
  }, [departments, filterQuery]);

  return {
    activeTab,
    isCollapsed,
    width,
    filterQuery,
    setFilterQuery,
    expandedFolders,
    activeItemKey,
    setActiveItemKey,
    toggleFolder,
    toggleCollapse,
    handleSelectTab,
    handleToggleDrawerForTab,
    handleMouseDown,
    departments: filteredDepartments,
  };
}
