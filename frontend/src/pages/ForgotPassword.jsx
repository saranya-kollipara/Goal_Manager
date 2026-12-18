import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Mail } from 'lucide-react';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/api';
import { isValidEmail } from '../utils/validators';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import styles from './AuthPages.module.css';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sentMessage, setSentMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSentMessage('');

    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await authService.requestPasswordReset(email.trim());
      setSentMessage(
        'If an account exists for that email, a password reset link has been dispatched. Check your inbox.'
      );
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to send password reset email.'));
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
          <h2 className={styles.asideQuote}>Recover access to your learning records.</h2>
          <p className={styles.asideCaption}>
            We will send a time-limited verification link so you can establish a new password safely.
          </p>
        </div>

        <div className={styles.asideFooter}>Supabase Auth Password Recovery</div>
      </aside>

      <main className={styles.formPane}>
        <div className={styles.formCard}>
          <Link to="/login" className={styles.backLink}>
            <ArrowLeft size={14} /> Back to sign in
          </Link>

          <span className="eyebrow">Account Recovery</span>
          <h1 className={styles.title}>Reset your password</h1>
          <p className={styles.subtitle}>
            Provide your registered email address to receive a password reset link.
          </p>

          {error && (
            <div className={`${styles.statusNotice} ${styles.noticeError}`} role="alert" style={{ marginTop: 16 }}>
              {error}
            </div>
          )}

          {sentMessage && (
            <div className={`${styles.statusNotice} ${styles.noticeSuccess}`} role="status" style={{ marginTop: 16 }}>
              {sentMessage}
            </div>
          )}

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <Input
              label="Registered email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="scholar@university.edu"
              required
              autoComplete="email"
              icon={<Mail size={16} />}
            />

            <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
              Send Reset Link
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default ForgotPassword;
