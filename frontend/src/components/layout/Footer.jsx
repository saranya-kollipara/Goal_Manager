import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <span>GoalCentric &middot; Agentic AI Learning Goal &amp; Adaptive Progress System &middot; {year}</span>
      <div className={styles.links}>
        <Link to="/planner">Study Planner</Link>
        <Link to="/assistant">AI Assistant</Link>
        <Link to="/analytics">Analytics</Link>
        <Link to="/profile">Settings</Link>
      </div>
    </footer>
  );
}

export default Footer;
