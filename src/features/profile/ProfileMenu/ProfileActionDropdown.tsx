import React from 'react';
import { Shield, User, Settings, CreditCard, HelpCircle, LogOut } from 'lucide-react';
import {
  DropdownMenu,
  DropdownContent,
  ProfileHeader,
  ProfileAvatar,
  ProfileInfo,
  ProfileName,
  ProfileEmail,
  DropdownDivider,
  DropdownItem,
} from '../../../components/layout/MainNavBar/styles';
import { ProfileAction, UserProp } from '../../../components/layout/MainNavBar/types';

export interface ProfileActionDropdownProps {
  user: UserProp | null;
  isSuperUser: boolean;
  userInitials: string;
  userRole?: string;
  onAction: (action: ProfileAction) => void;
}

const STANDARD_ITEMS: ReadonlyArray<{
  action: ProfileAction;
  label: string;
  icon: React.ReactNode;
}> = [
  { action: 'profile', label: 'My Profile', icon: <User size={18} /> },
  { action: 'settings', label: 'Settings', icon: <Settings size={18} /> },
  { action: 'billing', label: 'Billing', icon: <CreditCard size={18} /> },
];

export const ProfileActionDropdown: React.FC<ProfileActionDropdownProps> = ({
  user,
  isSuperUser,
  userInitials,
  userRole,
  onAction,
}) => {
  return (
    <DropdownMenu>
      <ProfileHeader>
        <ProfileAvatar>
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'User'}
              loading="lazy"
              width={48}
              height={48}
            />
          ) : (
            <span>{userInitials}</span>
          )}
        </ProfileAvatar>
        <ProfileInfo>
          <ProfileName>{user?.displayName || 'User'}</ProfileName>
          <ProfileEmail>{user?.email || userRole || ''}</ProfileEmail>
        </ProfileInfo>
      </ProfileHeader>
      <DropdownDivider />
      <DropdownContent>
        {isSuperUser && (
          <>
            <DropdownItem $isAdmin={true} onClick={() => onAction('admin')}>
              <Shield size={18} />
              <span>Admin Dashboard</span>
            </DropdownItem>
            <DropdownDivider />
          </>
        )}
        {STANDARD_ITEMS.map(({ action, label, icon }) => (
          <DropdownItem key={action} onClick={() => onAction(action)}>
            {icon}
            <span>{label}</span>
          </DropdownItem>
        ))}
        <DropdownDivider />
        <DropdownItem onClick={() => onAction('help')}>
          <HelpCircle size={18} />
          <span>Help Center</span>
        </DropdownItem>
        <DropdownDivider />
        <DropdownItem $isLogout={true} onClick={() => onAction('logout')}>
          <LogOut size={18} />
          <span>Log Out</span>
        </DropdownItem>
      </DropdownContent>
    </DropdownMenu>
  );
};
