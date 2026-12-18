import React from 'react';
import styles from './Loader.module.css';

export function Loader({ label = 'Loading...', fullPage = false, inline = false }) {
  if (inline) {
    return (
      <span className={styles.inline} role="status">
        <span className={`${styles.ring} ${styles.ringSm}`} aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <div className={`${styles.wrap} ${fullPage ? styles.fullPage : ''}`} role="status">
      <div className={styles.ring} aria-hidden="true" />
      {label && <p className={styles.label}>{label}</p>}
    </div>
  );
}

export function SkeletonLines({ lines = 3 }) {
  return (
    <div className={styles.skeletonStack} aria-hidden="true">
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={styles.skeletonLine}
          style={{ width: idx === lines - 1 ? '68%' : '100%' }}
        />
      ))}
    </div>
  );
}

export default Loader;
