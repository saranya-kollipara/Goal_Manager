import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { extractErrorMessage } from '../services/api';
import { isValidEmail, validatePassword, validateRequired } from '../utils/validators';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import styles from './AuthPages.module.css';

export function RegisterPage() {
  const { register, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [verificationMessage, setVerificationMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const next = {};
    const nameErr = validateRequired(fullName, 'Full name');
    if (nameErr) next.fullName = nameErr;
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    const passErr = validatePassword(password);
    if (passErr) next.password = passErr;
    if (password !== confirmPassword) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    setVerificationMessage('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });

      if (data?.session) {
        navigate('/onboarding', { replace: true });
      } else {
        setVerificationMessage(
          'Account created. Please check your inbox and confirm your email address before signing in.'
        );
      }
    } catch (err) {
      setSubmitError(extractErrorMessage(err, 'Registration failed. Please check your details.'));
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
          <h2 className={styles.asideQuote}>
            Design a personalized curriculum that adapts as you learn.
          </h2>
          <p className={styles.asideCaption}>
            Create your account to set your weekly study rhythm, decompose academic goals into milestones, and work with an adaptive AI study planner.
          </p>
        </div>

        <div className={styles.asideFooter}>
          Private student workspace &middot; Your learning records stay yours
        </div>
      </aside>

      <main className={styles.formPane}>
        <div className={styles.formCard}>
          <Link to="/" className={styles.backLink}>
            <ArrowLeft size={14} /> Back to home
          </Link>

          <span className="eyebrow">Create Account</span>
          <h1 className={styles.title}>Begin your study ledger</h1>
          <p className={styles.subtitle}>Register with your academic or personal email.</p>

          {!isSupabaseConfigured && (
            <div className={`${styles.statusNotice} ${styles.noticeWarning}`} style={{ marginTop: 16 }}>
              Configure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in{' '}
              <code>.env</code> to enable account registration.
            </div>
          )}

          {submitError && (
            <div className={`${styles.statusNotice} ${styles.noticeError}`} role="alert" style={{ marginTop: 16 }}>
              {submitError}
            </div>
          )}

          {verificationMessage && (
            <div className={`${styles.statusNotice} ${styles.noticeSuccess}`} role="status" style={{ marginTop: 16 }}>
              {verificationMessage}
            </div>
          )}

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <Input
              label="Full name"
              name="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Aarav Nair"
              error={errors.fullName}
              required
              autoComplete="name"
              icon={<User size={16} />}
            />

            <Input
              label="Email address"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="scholar@university.edu"
              error={errors.email}
              required
              autoComplete="email"
              icon={<Mail size={16} />}
            />

            <Input
              label="Password"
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
              label="Confirm password"
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              error={errors.confirmPassword}
              required
              autoComplete="new-password"
              icon={<Lock size={16} />}
            />

            <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
              Create Account
            </Button>
          </form>

          <div className={styles.altRow}>
            <span>Already have an account?</span>
            <Link to="/login" className={styles.inlineLink}>
              Sign in &rarr;
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default RegisterPage;
