// FILE: src/components/auth/RoleConfirmationModal.tsx
/**
 * White Caves Real Estate LLC - Sovereign Role Confirmation & Onboarding Modal
 * Standard: AEGIS Canonical 12-Way Architecture Standard & Single Purpose File Law
 * Single Purpose File Law: < 350 lines
 * Protocol: Turing Protocol Law T11 & T20 (Server-Enforced Role Confirmation)
 */

import React, { FC, useState } from 'react';
import { Shield, X, Clock } from 'lucide-react';
import { useUserRole, UserRole, ROLE_LABELS } from '../../context/UserRoleContext';
import { completeSocialRegistration } from '../../services/authService';
import { safeStorage } from '../../utils/safeStorage';
import {
  OverlayBackdrop,
  ModalCard,
  HeaderRow,
  HeaderTitleWrap,
  ModalTitle,
  ModalSubtitle,
  UserHighlight,
  CloseBtn,
  StatusBanner,
  FormGroup,
  FieldLabel,
  SelectInput,
  FooterRow,
  CancelBtn,
  ConfirmBtn,
} from './RoleConfirmationModal.styles';

export interface RoleConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRoleConfirmed?: (role: UserRole) => void;
}

type AccountCategory = 'client' | 'staff';

interface RoleOption {
  role: UserRole;
  label: string;
}

const ROLE_COLLECTIONS: Record<AccountCategory, RoleOption[]> = {
  client: [
    { role: 'landlord', label: 'Property Landlord (Asset Owner)' },
    { role: 'tenant', label: 'Leasing Tenant (Resident)' },
    { role: 'buyer', label: 'Property Buyer / Investor' },
  ],
  staff: [{ role: 'agent', label: 'Leasing Agent / Licensed Broker (Requires Approval)' }],
};

const BROKER_PENDING_MESSAGE =
  'Broker access pending admin approval — your request has been submitted for Managing Director & RERA BRN verification.';

export const RoleConfirmationModal: FC<RoleConfirmationModalProps> = ({
  isOpen,
  onClose,
  onRoleConfirmed,
}) => {
  const { user, confirmRole } = useUserRole();
  const [selectedCategory, setSelectedCategory] = useState<AccountCategory>('client');
  const [selectedRole, setSelectedRole] = useState<UserRole>('landlord');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const availableRoles = ROLE_COLLECTIONS[selectedCategory];

  const handleCategoryChange = (category: AccountCategory) => {
    setSelectedCategory(category);
    setSelectedRole(ROLE_COLLECTIONS[category][0].role);
    setPendingNotice(null);
    setErrorNotice(null);
  };

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    setPendingNotice(null);
    setErrorNotice(null);
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setErrorNotice(null);
    setPendingNotice(null);

    const category = selectedCategory;
    const hasServerToken = Boolean(safeStorage.get('token'));

    try {
      const response = await completeSocialRegistration(category, selectedRole);
      const serverRole = (response?.data?.user?.role ||
        (category === 'staff' ? 'guest' : selectedRole)) as UserRole;
      const isPending = Boolean(response?.data?.pendingApproval) || category === 'staff';

      if (response?.data?.token) {
        safeStorage.set('token', response.data.token);
        safeStorage.set('whitecaves_token', response.data.token);
      }
      if (response?.data?.user) {
        safeStorage.setJSON('user', response.data.user);
      }

      if (isPending) {
        setPendingNotice(BROKER_PENDING_MESSAGE);
        setIsSubmitting(false);
        return;
      }

      confirmRole(serverRole, response?.data?.user?.name || user?.name);
      setIsSubmitting(false);
      onRoleConfirmed?.(serverRole);
      onClose();
    } catch (err: unknown) {
      if (hasServerToken) {
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Unable to confirm role on the server. Please try again.';
        setErrorNotice(msg);
        setIsSubmitting(false);
        return;
      }

      if (category === 'staff') {
        setPendingNotice(BROKER_PENDING_MESSAGE);
        setIsSubmitting(false);
        return;
      }

      confirmRole(selectedRole, user?.name);
      setIsSubmitting(false);
      onRoleConfirmed?.(selectedRole);
      onClose();
    }
  };

  return (
    <OverlayBackdrop data-testid="role-confirmation-modal">
      <ModalCard>
        <HeaderRow>
          <HeaderTitleWrap>
            <Shield size={20} color="#EF4444" />
            <div>
              <ModalTitle>Confirm Your Sovereign Account Role</ModalTitle>
              <ModalSubtitle>
                Signed in as <UserHighlight>{user?.email || 'Authenticated User'}</UserHighlight>
              </ModalSubtitle>
            </div>
          </HeaderTitleWrap>
          <CloseBtn onClick={onClose} aria-label="Close role modal">
            <X size={18} />
          </CloseBtn>
        </HeaderRow>

        {pendingNotice && (
          <StatusBanner $tone="pending" data-testid="broker-pending-approval-banner">
            <Clock size={16} />
            <span>{pendingNotice}</span>
          </StatusBanner>
        )}

        {errorNotice && (
          <StatusBanner $tone="error" data-testid="role-confirmation-error-banner">
            <span>{errorNotice}</span>
          </StatusBanner>
        )}

        <FormGroup>
          <FieldLabel htmlFor="account-category-select">Account Type</FieldLabel>
          <SelectInput
            id="account-category-select"
            data-testid="account-category-select"
            value={selectedCategory}
            onChange={e => handleCategoryChange(e.target.value as AccountCategory)}
          >
            <option value="client">Client</option>
            <option value="staff">Employee</option>
          </SelectInput>
        </FormGroup>

        <FormGroup>
          <FieldLabel htmlFor="account-role-select">Role</FieldLabel>
          <SelectInput
            id="account-role-select"
            data-testid="account-role-select"
            value={selectedRole}
            onChange={e => handleRoleChange(e.target.value as UserRole)}
          >
            {availableRoles.map(opt => (
              <option key={opt.role} value={opt.role}>
                {opt.label}
              </option>
            ))}
          </SelectInput>
        </FormGroup>

        <FooterRow>
          <CancelBtn onClick={onClose}>Cancel</CancelBtn>
          <ConfirmBtn
            onClick={handleConfirm}
            disabled={isSubmitting}
            data-testid="confirm-role-submit-btn"
          >
            {isSubmitting
              ? 'Verifying Role...'
              : selectedCategory === 'staff'
                ? 'Request Broker Approval'
                : `Confirm as ${(ROLE_LABELS[selectedRole] || 'Role').split(' ')[0]}`}
          </ConfirmBtn>
        </FooterRow>
      </ModalCard>
    </OverlayBackdrop>
  );
};
