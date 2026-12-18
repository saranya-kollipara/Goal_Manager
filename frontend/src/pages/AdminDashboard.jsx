import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search, ShieldCheck } from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { extractErrorMessage } from '../services/api';
import { formatDate } from '../utils/dateUtils';
import DashboardLayout from '../components/layout/DashboardLayout';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';
import { useToast } from '../components/common/Toast';

export function AdminDashboard() {
  const toast = useToast();
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadAdminData = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [ovRes, usersRes] = await Promise.all([
        notificationService.getAdminOverview(signal),
        notificationService.getAdminUsers({}, signal),
      ]);
      setOverview(ovRes || {});
      const list = Array.isArray(usersRes) ? usersRes : usersRes?.users || usersRes?.items || [];
      setUsers(list);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load administrator console data.');
      if (msg) setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadAdminData(controller.signal);
    return () => controller.abort();
  }, [loadAdminData]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && (u.role || 'student').toLowerCase() !== roleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (u.full_name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  async function handleRoleChange(userId, nextRole) {
    setUpdatingId(userId);
    try {
      await notificationService.updateUserRole(userId, nextRole);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)));
      toast.success(`Updated user role to ${nextRole}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to update user role.'));
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleToggleActive(userRecord) {
    const nextActive = !(userRecord.is_active ?? true);
    setUpdatingId(userRecord.id);
    try {
      await notificationService.updateUserStatus(userRecord.id, nextActive);
      setUsers((prev) =>
        prev.map((u) => (u.id === userRecord.id ? { ...u, is_active: nextActive } : u))
      );
      toast.success(nextActive ? 'Account activated.' : 'Account suspended.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to update user status.'));
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">System Governance</span>
          <h1 className="page-header__title">Administrator Console</h1>
          <p className="page-header__subtitle">
            Monitor platform activity, manage student and administrator roles, and inspect aggregate engagement metrics.
          </p>
        </div>
        <div className="page-header__actions">
          <span className="badge badge--forest">
            <ShieldCheck size={12} /> Admin Access
          </span>
        </div>
      </div>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => loadAdminData()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Loader label="Loading administration metrics..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <section
            className="grid-4"
            style={{
              paddingBottom: 'var(--space-5)',
              borderBottom: '1px solid var(--border-hairline)',
            }}
          >
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Registered Users
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', color: 'var(--color-forest)' }}>
                {overview?.total_users ?? users.length}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Active Goals
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)' }}>
                {overview?.total_active_goals ?? 0}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Assessments Taken
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', color: 'var(--color-terracotta)' }}>
                {overview?.total_assessments ?? 0}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                AI Sessions Logged
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)' }}>
                {overview?.total_ai_interactions ?? 0}
              </div>
            </div>
          </section>

          <section>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                gap: 'var(--space-4)',
                marginBottom: 'var(--space-4)',
              }}
            >
              <h2 className="section-heading">User Directory</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
                <div style={{ width: 240 }}>
                  <Input
                    aria-label="Search users"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter by name or email..."
                    icon={<Search size={14} />}
                  />
                </div>
                <div style={{ width: 150 }}>
                  <Input
                    aria-label="Filter by role"
                    as="select"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                  >
                    <option value="all">All Roles</option>
                    <option value="student">Students</option>
                    <option value="admin">Admins</option>
                  </Input>
                </div>
              </div>
            </div>

            <div className="table-scroll">
              <table className="editorial-table">
                <thead>
                  <tr>
                    <th>Scholar</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 'var(--space-6)' }}>
                        No user accounts match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const isActive = u.is_active ?? true;
                      return (
                        <tr key={u.id}>
                          <td style={{ fontWeight: 500 }}>{u.full_name || 'Unnamed User'}</td>
                          <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                          <td>
                            <select
                              aria-label={`Role for ${u.email}`}
                              value={(u.role || 'student').toLowerCase()}
                              disabled={updatingId === u.id}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              style={{
                                padding: '4px 8px',
                                borderRadius: 'var(--radius-xs)',
                                border: '1px solid var(--border-strong)',
                                backgroundColor: 'var(--bg-elevated)',
                                fontSize: 'var(--text-xs)',
                              }}
                            >
                              <option value="student">Student</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                            {formatDate(u.created_at)}
                          </td>
                          <td>
                            <span className={`badge badge--${isActive ? 'forest' : 'danger'}`}>
                              {isActive ? 'Active' : 'Suspended'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={updatingId === u.id}
                              onClick={() => handleToggleActive(u)}
                            >
                              {isActive ? 'Suspend' : 'Activate'}
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

export default AdminDashboard;
