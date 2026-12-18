import React, { useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  CalendarClock,
  Compass,
  FileCheck2,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import styles from './Sidebar.module.css';

export function Sidebar({ isOpen, onClose, unreadNotifications = 0 }) {
  const { user, profile, role } = useAuth();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const displayName =
    profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Scholar';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const navGroups = [
    {
      label: 'Study Desk',
      items: [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/goals', label: 'My Goals', icon: Target },
        { to: '/planner', label: 'AI Study Planner', icon: Sparkles },
        { to: '/schedule', label: 'My Schedule', icon: CalendarClock },
        { to: '/calendar', label: 'Calendar', icon: Calendar },
      ],
    },
    {
      label: 'AI & Mastery',
      items: [
        { to: '/assistant', label: 'AI Assistant', icon: MessageSquareText },
        { to: '/assessments', label: 'Assessments', icon: FileCheck2 },
        { to: '/recommendations', label: 'Recommendations', icon: Compass },
      ],
    },
    {
      label: 'Insights & Record',
      items: [
        { to: '/progress', label: 'Progress Tracker', icon: TrendingUp },
        { to: '/analytics', label: 'Analytics', icon: BarChart3 },
        { to: '/achievements', label: 'Achievements', icon: Award },
        {
          to: '/notifications',
          label: 'Notifications',
          icon: Bell,
          badge: unreadNotifications > 0 ? unreadNotifications : null,
        },
      ],
    },
    {
      label: 'Account',
      items: [
        { to: '/profile', label: 'Profile & Settings', icon: Settings },
        ...(role === 'admin'
          ? [{ to: '/admin', label: 'Admin Console', icon: ShieldCheck }]
          : []),
      ],
    },
  ];

  return (
    <>
      {isOpen && <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />}
      <aside
        className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}
        aria-label="Primary navigation"
      >
        <div className={styles.brandRow}>
          <Link to="/dashboard" className={styles.brandLink} onClick={onClose}>
            <span className={styles.brandMark} aria-hidden="true">
              <BookOpen size={16} color="#F5F1E8" />
            </span>
            <span className={styles.brandText}>
              <span className={styles.brandName}>GoalCentric</span>
              <span className={styles.brandSub}>Academic Studio</span>
            </span>
          </Link>
          <button
            type="button"
            className={styles.closeMobileBtn}
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className={styles.navScroll}>
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className={styles.groupLabel}>{group.label}</div>
              <ul className={styles.navList}>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                        }
                      >
                        <span className={styles.navLinkInner}>
                          <Icon size={17} strokeWidth={1.85} />
                          <span>{item.label}</span>
                        </span>
                        {item.badge && <span className={styles.countPill}>{item.badge}</span>}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <Link to="/profile" className={styles.userCard} onClick={onClose}>
            <div className={styles.avatar} aria-hidden="true">
              {initials || 'S'}
            </div>
            <div className={styles.userMeta}>
              <div className={styles.userName}>{displayName}</div>
              <div className={styles.userRole}>{role}</div>
            </div>
          </Link>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
