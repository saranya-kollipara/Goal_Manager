import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Moon, Plus, Sun } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import Button from '../common/Button';
import styles from './Header.module.css';

const ROUTE_TITLES = {
  '/dashboard': 'Academic Desk',
  '/goals': 'Learning Goals',
  '/goals/new': 'New Learning Goal',
  '/planner': 'AI Study Planner',
  '/schedule': 'Study Schedule',
  '/assistant': 'AI Learning Assistant',
  '/progress': 'Progress Tracker',
  '/analytics': 'Performance Analytics',
  '/assessments': 'Assessments & Quizzes',
  '/recommendations': 'Curated Recommendations',
  '/notifications': 'Notifications',
  '/achievements': 'Achievement Center',
  '/calendar': 'Academic Calendar',
  '/profile': 'Profile & Settings',
  '/admin': 'Administrator Console',
};

export function Header({ onOpenSidebar, unreadNotifications = 0 }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const currentTitle =
    ROUTE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/goals/') ? 'Goal Details' : 'GoalCentric');

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuBtn}
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <span className={styles.sectionTitle}>{currentTitle}</span>
      </div>

      <div className={styles.actions}>
        <Link to="/goals/new" className="hide-mobile">
          <Button variant="primary" size="sm" icon={<Plus size={15} />}>
            New Goal
          </Button>
        </Link>

        <button
          type="button"
          className={styles.iconBtn}
          onClick={toggleTheme}
          aria-label={theme === 'evening' ? 'Switch to Warm Ivory paper theme' : 'Switch to Evening Study theme'}
          title={theme === 'evening' ? 'Warm Ivory theme' : 'Evening Study theme'}
        >
          {theme === 'evening' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <Link
          to="/notifications"
          className={styles.iconBtn}
          aria-label={`Notifications (${unreadNotifications} unread)`}
        >
          <Bell size={17} />
          {unreadNotifications > 0 && <span className={styles.badgeDot} aria-hidden="true" />}
        </Link>

        <button
          type="button"
          className={styles.iconBtn}
          onClick={handleLogout}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}

export default Header;
