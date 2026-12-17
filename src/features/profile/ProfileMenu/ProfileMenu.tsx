import React, { FC } from 'react';
import {
  UserPreferencesDropdown,
  UserPreferencesDropdownProps,
} from '../../../components/layout/PublicNavbar/UserPreferencesDropdown';
import { ProfileMenuItems } from './ProfileMenuItems';

export interface ProfileMenuProps extends UserPreferencesDropdownProps {}

export const ProfileMenu: FC<ProfileMenuProps> = ({ user, onClose }) => {
  return (
    <div data-testid="profile-dropdown-menu" className="relative z-[1100]">
      <UserPreferencesDropdown user={user} onClose={onClose} />
      <ProfileMenuItems />
    </div>
  );
};

export default ProfileMenu;
