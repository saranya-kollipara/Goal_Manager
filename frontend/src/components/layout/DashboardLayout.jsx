import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';
import { useNotifications } from '../../hooks/useNotifications';
import styles from './DashboardLayout.module.css';

export function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { unreadCount } = useNotifications(true);

  return (
    <div className={styles.shell}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        unreadNotifications={unreadCount}
      />

      <div className={styles.mainColumn}>
        <Header
          onOpenSidebar={() => setSidebarOpen(true)}
          unreadNotifications={unreadCount}
        />
        <main id="main-content" className={styles.mainContent} tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default DashboardLayout;
