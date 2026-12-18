import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, MessageSquareText, Plus, Sparkles } from 'lucide-react';
import { getTimeGreeting } from '../../utils/dateUtils';
import { formatHoursFromMinutes } from '../../utils/formatters';
import Button from '../common/Button';

export function WelcomeCard({
  userName,
  streakDays = 0,
  weeklyMinutes = 0,
  nextActionLabel = '',
  nextActionTo = '/planner',
}) {
  const greeting = getTimeGreeting();

  return (
    <section
      style={{
        paddingBottom: 'var(--space-6)',
        marginBottom: 'var(--space-6)',
        borderBottom: '1px solid var(--border-hairline)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 'var(--space-5)',
      }}
    >
      <div>
        <span className="eyebrow">Academic Desk &middot; Daily Overview</span>
        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(1.65rem, 2.5vw, 2.3rem)',
            marginTop: 'var(--space-1)',
          }}
        >
          {greeting}, {userName || 'Scholar'}
        </h1>
        <div
          style={{
            marginTop: 'var(--space-3)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-4)',
            fontSize: 'var(--text-sm)',
            color: 'var(--text-secondary)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Flame size={15} color="#B86F52" />
            <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {streakDays}
            </strong>{' '}
            day study streak
          </span>
          <span aria-hidden="true" style={{ color: 'var(--border-strong)' }}>
            |
          </span>
          <span>
            Weekly study time:{' '}
            <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {formatHoursFromMinutes(weeklyMinutes)}
            </strong>
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        <Link to="/goals/new">
          <Button variant="primary" size="sm" icon={<Plus size={15} />}>
            New Goal
          </Button>
        </Link>
        <Link to={nextActionTo}>
          <Button variant="secondary" size="sm" icon={<Sparkles size={15} />}>
            {nextActionLabel || 'Open Study Planner'}
          </Button>
        </Link>
        <Link to="/assistant">
          <Button variant="ghost" size="sm" icon={<MessageSquareText size={15} />}>
            Ask AI
          </Button>
        </Link>
      </div>
    </section>
  );
}

export default WelcomeCard;
