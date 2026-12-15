import React, { useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Outlet } from 'react-router-dom';
import TopCommandBar from './TopCommandBar';
import BottomStatusBar from './BottomStatusBar';
import {
  setBreakpoint,
  selectSidebar,
  selectLayout,
  closeMobileMenu,
} from '../../store/slices/navigationUISlice';
import { selectActiveRole } from '../../store/slices/accessControlSlice';
import './AppShell.css';

const CommandSidebar: React.FC<any> = () => null;

interface AppShellProps {
  children?: React.ReactNode;
}

const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const dispatch = useDispatch();
  const sidebar = useSelector(selectSidebar);
  const layout = useSelector(selectLayout);
  const activeRole = useSelector(selectActiveRole);

  const handleResize = useCallback(() => {
    dispatch(setBreakpoint(window.innerWidth));
  }, [dispatch]);

  useEffect(() => {
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
      }
      if (e.key === 'Escape') {
        dispatch(closeMobileMenu());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch]);

  const isMobile = layout.breakpoint === 'mobile';

  return (
    <div
      className={`app-shell ${layout.breakpoint} ${sidebar.isCollapsed ? 'sidebar-collapsed' : ''}`}
      data-testid="app-shell"
    >
      <TopCommandBar />

      <div className="app-shell-body">
        <CommandSidebar />

        <main className="app-shell-main">{children || <Outlet />}</main>
      </div>

      <BottomStatusBar roleLabel={activeRole || 'AEGIS V6.0'} />

      {isMobile && layout.isMobileMenuOpen && (
        <div className="mobile-overlay" onClick={() => dispatch(closeMobileMenu())} />
      )}
    </div>
  );
};

export default AppShell;
