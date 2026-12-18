import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Lock, Mail } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { extractErrorMessage } from '../services/api';
import { isValidEmail } from '../utils/validators';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import styles from './AuthPages.module.css';

export function LoginPage() {
  const { login, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  function validate() {
    const next = {};
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (err) {
      setSubmitError(extractErrorMessage(err, 'Unable to sign in. Please verify your credentials.'));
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
            “Consistent scholarly progress comes from small, well-measured commitments.”
          </h2>
          <p className={styles.asideCaption}>
            Sign in to resume your active learning goals, inspect AI-scheduled study blocks, and review your diagnostic progress.
          </p>
        </div>

        <div className={styles.asideFooter}>
          Authenticated securely via Supabase Auth &middot; FastAPI token verification
        </div>
      </aside>

      <main className={styles.formPane}>
        <div className={styles.formCard}>
          <Link to="/" className={styles.backLink}>
            <ArrowLeft size={14} /> Back to home
          </Link>

          <span className="eyebrow">Member Access</span>
          <h1 className={styles.title}>Sign in to your study desk</h1>
          <p className={styles.subtitle}>Enter your account email and password to continue.</p>

          {!isSupabaseConfigured && (
            <div className={`${styles.statusNotice} ${styles.noticeWarning}`} style={{ marginTop: 16 }}>
              Supabase credentials are not configured in <code>.env</code> yet. Set{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to enable authentication.
            </div>
          )}

          {submitError && (
            <div className={`${styles.statusNotice} ${styles.noticeError}`} role="alert" style={{ marginTop: 16 }}>
              {submitError}
            </div>
          )}

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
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
              placeholder="Enter your password"
              error={errors.password}
              required
              autoComplete="current-password"
              icon={<Lock size={16} />}
              labelAction={
                <Link to="/forgot-password" className={styles.inlineLink} style={{ fontSize: 'var(--text-xs)' }}>
                  Forgot password?
                </Link>
              }
            />

            <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
              Sign In
            </Button>
          </form>

          <div className={styles.altRow}>
            <span>New to GoalCentric?</span>
            <Link to="/register" className={styles.inlineLink}>
              Create an account &rarr;
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
