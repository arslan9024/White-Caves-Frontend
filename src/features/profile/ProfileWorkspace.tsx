import React, { useEffect, useState } from 'react';
import { ShieldCheck, User, Sliders, CheckCircle2, Save, RotateCcw } from 'lucide-react';
import { AvatarUploader } from './AvatarUploader';
import { calculateProfileCompleteness } from './profileMath.fp';
import { useMyProfile, useUpdateProfile } from './profileQueries';

type ProfileTab = 'personal' | 'security' | 'preferences';

export const ProfileWorkspace: React.FC = () => {
  const { data: profile, isLoading, error } = useMyProfile();
  const updateMutation = useUpdateProfile();
  const [activeTab, setActiveTab] = useState<ProfileTab>('personal');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [reraBrn, setReraBrn] = useState('');
  const [departmentFloor, setDepartmentFloor] = useState('');

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.fullName ?? '');
    setPhone(profile.phone ?? '');
    setReraBrn(profile.reraBrn ?? '');
    setDepartmentFloor(profile.departmentFloor ?? '');
  }, [profile]);

  if (isLoading) {
    return <div className="p-6 text-sm text-slate-500">Loading profile...</div>;
  }
  if (error || !profile) {
    return <div className="p-6 text-sm text-red-600">Unable to load profile.</div>;
  }

  const completeness = calculateProfileCompleteness(profile);
  const isDirty =
    fullName !== (profile.fullName ?? '') ||
    phone !== (profile.phone ?? '') ||
    reraBrn !== (profile.reraBrn ?? '') ||
    departmentFloor !== (profile.departmentFloor ?? '');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(
      { fullName, phone, reraBrn, departmentFloor },
      {
        onSuccess: () => setToast({ msg: 'Profile updated', type: 'success' }),
        onError: err => setToast({ msg: err.message, type: 'error' }),
      }
    );
  };

  const handleReset = () => {
    setFullName(profile.fullName ?? '');
    setPhone(profile.phone ?? '');
    setReraBrn(profile.reraBrn ?? '');
    setDepartmentFloor(profile.departmentFloor ?? '');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {toast && (
        <div
          className={`rounded-lg px-4 py-2.5 text-xs font-medium ${
            toast.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
          }`}
        >
          {toast.msg}
        </div>
      )}

      <div className="flex flex-col items-center gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row">
        <AvatarUploader
          name={profile.fullName || profile.email}
          avatarUrl={profile.avatarUrl}
          onToast={(msg, type) => setToast({ msg, type })}
        />
        <div className="flex-1 space-y-2 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {profile.fullName || profile.email}
            </h1>
            <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-white dark:bg-slate-700">
              {profile.role}
            </span>
            {profile.reraBrn && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" /> BRN {profile.reraBrn}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            {profile.departmentFloor || 'Unassigned Department Floor'} · {profile.email}
          </p>
          <div className="pt-1">
            <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-600 dark:text-slate-400">
              <span>Profile Completeness</span>
              <span>{completeness.percent}%</span>
            </div>
            <progress
              value={completeness.percent}
              max={100}
              className="h-2 w-full overflow-hidden rounded-full accent-red-600"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        {(
          [
            ['personal', 'Personal & Broker Info', User],
            ['security', 'Security & Sessions', ShieldCheck],
            ['preferences', 'Workspace Preferences', Sliders],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
              activeTab === id
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'personal' && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Full Name</span>
              <input
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                required
                minLength={2}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Phone / WhatsApp</span>
              <input
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>RERA BRN</span>
              <input
                value={reraBrn}
                onChange={e => setReraBrn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Department Floor</span>
              <input
                value={departmentFloor}
                onChange={e => setDepartmentFloor(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </label>
          </div>
          {isDirty && (
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" /> Save Changes
              </button>
            </div>
          )}
        </form>
      )}

      {activeTab === 'security' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <p className="font-semibold text-slate-900 dark:text-white">
            Two-Factor Authentication: {profile.twoFactorEnabled ? 'Enabled' : 'Disabled'}
          </p>
          <p className="mt-1">Timezone: {profile.timezone}</p>
        </div>
      )}

      {activeTab === 'preferences' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          Theme, Language (EN/AR RTL), and Currency (AED/USD) are synchronized with the global
          Context Triad.
        </div>
      )}
    </div>
  );
};
