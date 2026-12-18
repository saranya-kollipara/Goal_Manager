import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Lock } from 'lucide-react';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/api';
import { validatePassword } from '../utils/validators';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import styles from './AuthPages.module.css';

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    setSuccessMsg('');

    const next = {};
    const passErr = validatePassword(password);
    if (passErr) next.password = passErr;
    if (password !== confirmPassword) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await authService.updatePassword(password);
      setSuccessMsg('Password updated successfully. Redirecting to sign in...');
      setTimeout(() => navigate('/login', { replace: true }), 1400);
    } catch (err) {
      setSubmitError(
        extractErrorMessage(
          err,
          'Unable to reset password. Make sure you opened this page from your recovery email link.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.authShell}>
      <aside className={styles.aside}>
        <Link to="/" className={styles.brandLink}>
          <span className={styles.brandMark} aria-hidden="true">
            <BookOpen size={17} color="#F5F1E8" />
          </span>
          <span className={styles.brandName}>GoalCentric</span>
        </Link>

        <div>
          <h2 className={styles.asideQuote}>Establish a new password for your workspace.</h2>
          <p className={styles.asideCaption}>
            Choose a strong password combining letters and numbers to protect your academic plans and assessments.
          </p>
        </div>

        <div className={styles.asideFooter}>GoalCentric Account Security</div>
      </aside>

      <main className={styles.formPane}>
        <div className={styles.formCard}>
          <Link to="/login" className={styles.backLink}>
            <ArrowLeft size={14} /> Return to sign in
          </Link>

          <span className="eyebrow">New Credentials</span>
          <h1 className={styles.title}>Choose a new password</h1>
          <p className={styles.subtitle}>Enter and confirm your new account password below.</p>

          {submitError && (
            <div className={`${styles.statusNotice} ${styles.noticeError}`} role="alert" style={{ marginTop: 16 }}>
              {submitError}
            </div>
          )}

          {successMsg && (
            <div className={`${styles.statusNotice} ${styles.noticeSuccess}`} role="status" style={{ marginTop: 16 }}>
              {successMsg}
            </div>
          )}

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <Input
              label="New password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters with letter & number"
              error={errors.password}
              required
              autoComplete="new-password"
              icon={<Lock size={16} />}
            />

            <Input
              label="Confirm new password"
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              error={errors.confirmPassword}
              required
              autoComplete="new-password"
              icon={<Lock size={16} />}
            />

            <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
              Update Password
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default ResetPasswordPage;
