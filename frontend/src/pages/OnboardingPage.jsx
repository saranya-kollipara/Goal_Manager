import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../components/common/Toast';
import { validateFutureOrTodayDate, validateRequired } from '../utils/validators';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import styles from './OnboardingPage.module.css';

const STEPS = [
  '1. Academic Context',
  '2. Study Cadence',
  '3. Initial Learning Goal',
];

const STUDY_WINDOWS = [
  { id: 'morning', title: 'Morning Focus', desc: '6:00 AM – 11:30 AM' },
  { id: 'afternoon', title: 'Afternoon Deep Work', desc: '12:00 PM – 5:00 PM' },
  { id: 'evening', title: 'Evening Review', desc: '6:00 PM – 10:30 PM' },
  { id: 'flexible', title: 'Flexible Cadence', desc: 'Balanced across the week' },
];

export function OnboardingPage() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    full_name: profile?.full_name || user?.user_metadata?.full_name || '',
    academic_level: 'undergraduate',
    primary_focus: '',
    weekly_hours: '10',
    session_duration_minutes: '45',
    preferred_study_window: 'evening',
    learning_style: 'structured_milestones',
    initial_goal_title: '',
    initial_goal_category: 'Computer Science',
    initial_goal_deadline: '',
    skill_level: 'intermediate',
  });

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  }

  function validateCurrentStep() {
    if (step === 0) {
      const nameErr = validateRequired(form.full_name, 'Full name');
      if (nameErr) return nameErr;
      const focusErr = validateRequired(form.primary_focus, 'Primary learning focus');
      if (focusErr) return focusErr;
    }
    if (step === 1) {
      const hrs = Number(form.weekly_hours);
      if (!Number.isFinite(hrs) || hrs < 1 || hrs > 80) {
        return 'Weekly study availability must be between 1 and 80 hours.';
      }
    }
    if (step === 2 && form.initial_goal_title.trim()) {
      const dateErr = validateFutureOrTodayDate(form.initial_goal_deadline, 'Target deadline');
      if (dateErr) return dateErr;
    }
    return '';
  }

  function handleNext() {
    const err = validateCurrentStep();
    if (err) {
      setError(err);
      return;
    }
    setStep((s) => Math.min(2, s + 1));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validateCurrentStep();
    if (err) {
      setError(err);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await authService.submitOnboarding({
        full_name: form.full_name.trim(),
        academic_level: form.academic_level,
        primary_focus: form.primary_focus.trim(),
        weekly_hours: Number(form.weekly_hours),
        session_duration_minutes: Number(form.session_duration_minutes),
        preferred_study_window: form.preferred_study_window,
        learning_style: form.learning_style,
        skill_level: form.skill_level,
        initial_goal: form.initial_goal_title.trim()
          ? {
              title: form.initial_goal_title.trim(),
              category: form.initial_goal_category,
              deadline: form.initial_goal_deadline,
              priority: 'high',
            }
          : null,
      });

      await refreshProfile();
      toast.success('Study profile saved. Welcome to GoalCentric.');
      navigate('/dashboard', { replace: true });
    } catch (errResponse) {
      setError(extractErrorMessage(errResponse, 'Unable to complete onboarding. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <span className={styles.brand}>
            <BookOpen size={18} />
            GoalCentric
          </span>
          <span className="badge badge--olive">Profile Setup</span>
        </div>

        <div className={styles.stepper} aria-label="Onboarding progress">
          {STEPS.map((label, idx) => (
            <div
              key={label}
              className={`${styles.stepItem} ${
                idx === step ? styles.stepActive : idx < step ? styles.stepDone : ''
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        <form className={styles.sheet} onSubmit={handleSubmit}>
          <span className="eyebrow">Step {step + 1} of 3</span>
          <h1 className={styles.title}>
            {step === 0 && 'Establish your academic context'}
            {step === 1 && 'Configure your weekly study cadence'}
            {step === 2 && 'Set your first learning goal (optional)'}
          </h1>
          <p className={styles.subtitle}>
            {step === 0 && 'This calibrates your AI assistant explanations and recommended assessments.'}
            {step === 1 && 'The study planner uses your capacity limits to prevent overloaded days.'}
            {step === 2 && 'You can start with one anchor goal now or add goals later from your dashboard.'}
          </p>

          {error && (
            <div className="error-banner" style={{ marginTop: 16 }} role="alert">
              <span>{error}</span>
            </div>
          )}

          {step === 0 && (
            <div className={styles.fields}>
              <Input
                label="Full name"
                name="full_name"
                value={form.full_name}
                onChange={(e) => updateField('full_name', e.target.value)}
                required
                placeholder="Your full name"
              />

              <Input
                label="Academic track"
                name="academic_level"
                as="select"
                value={form.academic_level}
                onChange={(e) => updateField('academic_level', e.target.value)}
              >
                <option value="high_school">High School / Pre-University</option>
                <option value="undergraduate">Undergraduate Student</option>
                <option value="graduate">Graduate / Research Scholar</option>
                <option value="professional">Working Professional / Upskilling</option>
                <option value="self_directed">Independent Self-Directed Learner</option>
              </Input>

              <Input
                label="Primary subjects or discipline"
                name="primary_focus"
                value={form.primary_focus}
                onChange={(e) => updateField('primary_focus', e.target.value)}
                required
                placeholder="e.g. Machine Learning, Linear Algebra, Backend Systems"
              />

              <Input
                label="Current proficiency level"
                name="skill_level"
                as="select"
                value={form.skill_level}
                onChange={(e) => updateField('skill_level', e.target.value)}
              >
                <option value="beginner">Foundational (Building core concepts)</option>
                <option value="intermediate">Intermediate (Applying concepts to projects)</option>
                <option value="advanced">Advanced (Deep mastery &amp; synthesis)</option>
              </Input>
            </div>
          )}

          {step === 1 && (
            <div className={styles.fields}>
              <div className="grid-2">
                <Input
                  label="Weekly study availability (hours)"
                  name="weekly_hours"
                  type="number"
                  min={1}
                  max={80}
                  value={form.weekly_hours}
                  onChange={(e) => updateField('weekly_hours', e.target.value)}
                  required
                />
                <Input
                  label="Preferred session length"
                  name="session_duration_minutes"
                  as="select"
                  value={form.session_duration_minutes}
                  onChange={(e) => updateField('session_duration_minutes', e.target.value)}
                >
                  <option value="25">25 minutes (Pomodoro)</option>
                  <option value="45">45 minutes (Focused block)</option>
                  <option value="60">60 minutes (Deep work)</option>
                  <option value="90">90 minutes (Extended seminar)</option>
                </Input>
              </div>

              <div>
                <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500, marginBottom: 8 }}>
                  Preferred study window
                </div>
                <div className={styles.choiceGrid}>
                  {STUDY_WINDOWS.map((win) => (
                    <button
                      key={win.id}
                      type="button"
                      onClick={() => updateField('preferred_study_window', win.id)}
                      className={`${styles.choiceBtn} ${
                        form.preferred_study_window === win.id ? styles.choiceBtnSelected : ''
                      }`}
                    >
                      <div className={styles.choiceTitle}>{win.title}</div>
                      <div className={styles.choiceDesc}>{win.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className={styles.fields}>
              <Input
                label="First learning goal title"
                name="initial_goal_title"
                value={form.initial_goal_title}
                onChange={(e) => updateField('initial_goal_title', e.target.value)}
                placeholder="e.g. Complete Stanford CS229 & Build Regression Library"
                hint="Leave blank if you prefer to define goals after exploring the dashboard."
              />

              <div className="grid-2">
                <Input
                  label="Category"
                  name="initial_goal_category"
                  as="select"
                  value={form.initial_goal_category}
                  onChange={(e) => updateField('initial_goal_category', e.target.value)}
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Data Science & AI">Data Science &amp; AI</option>
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Languages & Humanities">Languages &amp; Humanities</option>
                  <option value="Exam Preparation">Exam Preparation</option>
                </Input>

                <Input
                  label="Target deadline"
                  name="initial_goal_deadline"
                  type="date"
                  value={form.initial_goal_deadline}
                  onChange={(e) => updateField('initial_goal_deadline', e.target.value)}
                />
              </div>
            </div>
          )}

          <div className={styles.footerActions}>
            {step > 0 ? (
              <Button
                type="button"
                variant="secondary"
                icon={<ArrowLeft size={15} />}
                onClick={() => setStep((s) => s - 1)}
              >
                Back
              </Button>
            ) : (
              <span />
            )}

            {step < 2 ? (
              <Button type="button" variant="primary" icon={<ArrowRight size={15} />} onClick={handleNext}>
                Continue
              </Button>
            ) : (
              <Button type="submit" variant="primary" loading={submitting} icon={<Check size={15} />}>
                Complete Setup
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default OnboardingPage;
