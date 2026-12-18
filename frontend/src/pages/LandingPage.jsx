import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import styles from './LandingPage.module.css';

const PILLARS = [
  {
    num: '01',
    title: 'Structured Goal Architecture',
    detail:
      'Break multi-month academic objectives into ordered milestones, atomic study tasks, priority tiers, and verifiable deadlines. Progress updates automatically as you complete real coursework.',
  },
  {
    num: '02',
    title: 'Human-Reviewed AI Study Planner',
    detail:
      'Generate daily, weekly, and monthly schedules tailored to your weekly study capacity. Every AI-proposed adjustment surfaces conflict indicators and awaits your explicit approval or rescheduling.',
  },
  {
    num: '03',
    title: 'Context-Aware AI Learning Assistant',
    detail:
      'Ask conceptual questions, request worked examples, and inspect curated external documentation tied directly to your active goals through a dedicated conversational workspace.',
  },
  {
    num: '04',
    title: 'Diagnostic Assessments & Adaptive Analytics',
    detail:
      'Test mastery with timed, topic-scoped quizzes that keep answers sealed until submission, then track planned versus actual study consistency and export formal PDF reports.',
  },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className={styles.page}>
      <header className={styles.masthead}>
        <div className={styles.mastheadInner}>
          <Link to="/" className={styles.brand}>
            <span className={styles.brandBadge} aria-hidden="true">
              <BookOpen size={17} color="#F5F1E8" />
            </span>
            <span className={styles.brandTitle}>GoalCentric</span>
          </Link>

          <nav className={styles.navLinks} aria-label="Landing navigation">
            <a href="#pillars">Architecture</a>
            <a href="#workflow">Cadence</a>
          </nav>

          <div className={styles.navActions}>
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button variant="primary" size="sm" icon={<ArrowRight size={15} />}>
                  Open Studio
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Create Account
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className={styles.container}>
        <section className={styles.hero}>
          <div>
            <span className="eyebrow">Academic Goal &amp; Adaptive Progress Studio</span>
            <h1 className={styles.heroTitle}>
              Turn ambitious learning into a structured academic cadence.
            </h1>
            <p className={styles.heroLead}>
              GoalCentric pairs disciplined milestone planning with an agentic AI study planner,
              diagnostic assessments, and real-time progress telemetry built for serious learners.
            </p>
            <div className={styles.heroCtas}>
              <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                <Button variant="primary" size="lg" icon={<ArrowRight size={17} />}>
                  {isAuthenticated ? 'Continue to Dashboard' : 'Start Your Study Plan'}
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg">
                  Sign In to Workspace
                </Button>
              </Link>
            </div>
            <div className={styles.heroMeta}>
              <div>
                <strong>Goal Decomposition</strong>
                Milestones &amp; prioritized tasks
              </div>
              <div>
                <strong>Adaptive Scheduling</strong>
                Approval-gated AI proposals
              </div>
              <div>
                <strong>Verified Mastery</strong>
                Assessments &amp; PDF exports
              </div>
            </div>
          </div>

          <aside className={styles.previewSheet} aria-label="Interface preview">
            <div className={styles.previewTopbar}>
              <span>Interface Preview &middot; Study Desk</span>
              <span className="badge badge--forest">Adaptive Cycle</span>
            </div>
            <div className={styles.previewBody}>
              <div className={styles.previewGoal}>
                <div className={styles.previewGoalHeader}>
                  <h2 className={styles.previewGoalTitle}>Distributed Systems Mastery</h2>
                  <span className="badge badge--terracotta">High Priority</span>
                </div>
                <div className="progress-track" aria-hidden="true">
                  <div className="progress-fill" style={{ width: '64%' }} />
                </div>
              </div>

              <div className={styles.previewRow}>
                <div>
                  <div style={{ fontWeight: 500 }}>Raft Consensus &amp; Leader Election</div>
                  <div className={styles.previewRowMeta}>Milestone 02 &middot; Reading + Lab</div>
                </div>
                <span className="badge badge--olive">
                  <Clock size={12} /> 45m
                </span>
              </div>

              <div className={styles.previewRow}>
                <div>
                  <div style={{ fontWeight: 500 }}>Checkpoint Quiz: Replication Safety</div>
                  <div className={styles.previewRowMeta}>10 questions &middot; Timed</div>
                </div>
                <span className="badge badge--forest">
                  <CheckCircle2 size={12} /> Scheduled
                </span>
              </div>

              <div className={styles.previewProposal}>
                <span>
                  <Sparkles size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} />
                  AI Planner proposed 2 Thursday study blocks
                </span>
                <strong>Review &rarr;</strong>
              </div>
            </div>
          </aside>
        </section>

        <section id="pillars" className={styles.chapterSection}>
          <div className={styles.chapterIntro}>
            <span className="eyebrow">System Architecture</span>
            <h2 className={styles.chapterTitle}>
              Four integrated disciplines for measurable academic progress.
            </h2>
          </div>

          <div className={styles.chapterList}>
            {PILLARS.map((item) => (
              <article key={item.num} className={styles.chapterRow}>
                <div className={styles.chapterIndex}>{item.num}</div>
                <h3 className={styles.chapterName}>{item.title}</h3>
                <p className={styles.chapterDesc}>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="workflow" className={styles.workflowSection}>
          <span className="eyebrow">The Weekly Cadence</span>
          <h2 className={styles.chapterTitle}>How your semester stays on track.</h2>

          <div className={styles.workflowGrid}>
            <div className={styles.workflowStep}>
              <span className="eyebrow">Step 1</span>
              <h3 className={styles.workflowStepTitle}>Define goals &amp; weekly capacity</h3>
              <p className={styles.workflowStepText}>
                Set target deadlines, learning categories, and realistic weekly hours during onboarding so the planner respects your real schedule.
              </p>
            </div>
            <div className={styles.workflowStep}>
              <span className="eyebrow">Step 2</span>
              <h3 className={styles.workflowStepTitle}>Review AI schedules before committing</h3>
              <p className={styles.workflowStepText}>
                Inspect suggested study sessions, resolve time conflicts, and approve or reschedule blocks before they enter your active calendar.
              </p>
            </div>
            <div className={styles.workflowStep}>
              <span className="eyebrow">Step 3</span>
              <h3 className={styles.workflowStepTitle}>Validate retention with analytics</h3>
              <p className={styles.workflowStepText}>
                Complete diagnostic quizzes, review topic-wise explanations, and track planned versus actual progress across every goal.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.closing}>
          <div>
            <span className="eyebrow">Begin Today</span>
            <h2 className={styles.closingTitle}>
              Build a study routine grounded in clarity, not clutter.
            </h2>
          </div>
          <div className={styles.heroCtas} style={{ marginTop: 0 }}>
            <Link to="/register">
              <Button variant="primary" size="lg" icon={<ArrowRight size={17} />}>
                Create Student Account
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" size="lg">
                Sign In
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className={styles.landingFooter}>
        <div className={`${styles.container} ${styles.landingFooterInner}`}>
          <span>GoalCentric &middot; Agentic AI Personalized Learning &amp; Adaptive Progress System</span>
          <span>Powered by FastAPI &amp; Supabase Auth</span>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
