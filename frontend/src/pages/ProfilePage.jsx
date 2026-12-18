import React, { useEffect, useState } from 'react';
import { LogOut, Moon, Save, Sun } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/api';
import { validatePassword } from '../utils/validators';
import DashboardLayout from '../components/layout/DashboardLayout';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { useToast } from '../components/common/Toast';

export function ProfilePage() {
  const { user, profile, refreshProfile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();

  const [profileForm, setProfileForm] = useState({
    full_name: '',
    academic_level: 'undergraduate',
    primary_focus: '',
    weekly_hours: '10',
    session_duration_minutes: '45',
    preferred_study_window: 'evening',
    email_notifications: true,
    study_reminders: true,
  });

  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setProfileForm({
      full_name: profile?.full_name || user?.user_metadata?.full_name || '',
      academic_level: profile?.academic_level || 'undergraduate',
      primary_focus: profile?.primary_focus || '',
      weekly_hours: String(profile?.weekly_hours ?? 10),
      session_duration_minutes: String(profile?.session_duration_minutes ?? 45),
      preferred_study_window: profile?.preferred_study_window || 'evening',
      email_notifications: profile?.email_notifications ?? true,
      study_reminders: profile?.study_reminders ?? true,
    });
  }, [profile, user]);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await authService.updateProfile({
        full_name: profileForm.full_name.trim(),
        academic_level: profileForm.academic_level,
        primary_focus: profileForm.primary_focus.trim(),
      });
      await authService.updatePreferences({
        weekly_hours: Number(profileForm.weekly_hours),
        session_duration_minutes: Number(profileForm.session_duration_minutes),
        preferred_study_window: profileForm.preferred_study_window,
        email_notifications: profileForm.email_notifications,
        study_reminders: profileForm.study_reminders,
      });
      await refreshProfile();
      toast.success('Profile and study preferences saved.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to save profile settings.'));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleUpdatePassword(e) {
    e.preventDefault();
    const errMsg = validatePassword(newPassword);
    if (errMsg) {
      toast.error(errMsg);
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await authService.updatePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update password.'));
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Personal Configuration</span>
          <h1 className="page-header__title">Profile &amp; Settings</h1>
          <p className="page-header__subtitle">
            Manage your academic profile, weekly study availability, notification preferences, and account security.
          </p>
        </div>
      </div>

      <div className="editorial-split">
        <form
          onSubmit={handleSaveProfile}
          className="surface-paper"
          style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}
        >
          <h2 className="section-heading">Academic Profile &amp; Study Capacity</h2>

          <Input label="Email address" value={user?.email || ''} disabled />

          <Input
            label="Full name"
            value={profileForm.full_name}
            onChange={(e) => setProfileForm((p) => ({ ...p, full_name: e.target.value }))}
            required
          />

          <div className="grid-2">
            <Input
              label="Academic track"
              as="select"
              value={profileForm.academic_level}
              onChange={(e) => setProfileForm((p) => ({ ...p, academic_level: e.target.value }))}
            >
              <option value="high_school">High School</option>
              <option value="undergraduate">Undergraduate</option>
              <option value="graduate">Graduate / Research</option>
              <option value="professional">Professional</option>
              <option value="self_directed">Self-Directed</option>
            </Input>

            <Input
              label="Primary discipline"
              value={profileForm.primary_focus}
              onChange={(e) => setProfileForm((p) => ({ ...p, primary_focus: e.target.value }))}
            />
          </div>

          <div className="grid-3">
            <Input
              label="Weekly hours"
              type="number"
              min={1}
              max={80}
              value={profileForm.weekly_hours}
              onChange={(e) => setProfileForm((p) => ({ ...p, weekly_hours: e.target.value }))}
            />
            <Input
              label="Session length"
              as="select"
              value={profileForm.session_duration_minutes}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, session_duration_minutes: e.target.value }))
              }
            >
              <option value="25">25 min</option>
              <option value="45">45 min</option>
              <option value="60">60 min</option>
              <option value="90">90 min</option>
            </Input>
            <Input
              label="Preferred window"
              as="select"
              value={profileForm.preferred_study_window}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, preferred_study_window: e.target.value }))
              }
            >
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
              <option value="flexible">Flexible</option>
            </Input>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 'var(--text-sm)' }}>
              <input
                type="checkbox"
                checked={profileForm.study_reminders}
                onChange={(e) => setProfileForm((p) => ({ ...p, study_reminders: e.target.checked }))}
              />
              Enable scheduled study reminders &amp; overdue alerts
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 'var(--text-sm)' }}>
              <input
                type="checkbox"
                checked={profileForm.email_notifications}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, email_notifications: e.target.checked }))
                }
              />
              Receive weekly academic progress summary
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
            <Button type="submit" variant="primary" loading={savingProfile} icon={<Save size={15} />}>
              Save Profile Settings
            </Button>
          </div>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <section className="surface-paper" style={{ padding: 'var(--space-5)' }}>
            <h2 className="section-heading" style={{ fontSize: 'var(--text-lg)' }}>
              Reading Surface Theme
            </h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 4, marginBottom: 12 }}>
              Switch between daylight Warm Ivory paper and low-glare Evening Study mode.
            </p>
            <Button
              variant="secondary"
              size="sm"
              icon={theme === 'evening' ? <Sun size={15} /> : <Moon size={15} />}
              onClick={toggleTheme}
            >
              {theme === 'evening' ? 'Switch to Warm Ivory' : 'Switch to Evening Study'}
            </Button>
          </section>

          <form
            onSubmit={handleUpdatePassword}
            className="surface-paper"
            style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
          >
            <h2 className="section-heading" style={{ fontSize: 'var(--text-lg)' }}>
              Change Password
            </h2>
            <Input
              label="New password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
            />
            <Input
              label="Confirm password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
            />
            <Button type="submit" variant="secondary" loading={savingPassword}>
              Update Password
            </Button>
          </form>

          <section className="surface-paper" style={{ padding: 'var(--space-5)' }}>
            <h2 className="section-heading" style={{ fontSize: 'var(--text-lg)', marginBottom: 8 }}>
              Session
            </h2>
            <Button variant="ghost" icon={<LogOut size={15} />} onClick={logout}>
              Sign out of GoalCentric
            </Button>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ProfilePage;
