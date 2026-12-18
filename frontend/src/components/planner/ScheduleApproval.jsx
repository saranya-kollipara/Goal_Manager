import React, { useState } from 'react';
import { AlertTriangle, Check, Clock, Sparkles, X } from 'lucide-react';
import { formatDate, formatTimeOnly } from '../../utils/dateUtils';
import { formatDuration } from '../../utils/formatters';
import Button from '../common/Button';
import Input from '../common/Input';
import Modal from '../common/Modal';

export function ScheduleApproval({
  proposals = [],
  onApprove,
  onReject,
  busyId = null,
}) {
  const [rejectingItem, setRejectingItem] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  if (proposals.length === 0) return null;

  async function confirmReject(e) {
    e.preventDefault();
    if (!rejectingItem) return;
    const id = rejectingItem.id || rejectingItem.proposal_id;
    await onReject?.(id, rejectReason.trim());
    setRejectingItem(null);
    setRejectReason('');
  }

  return (
    <section
      aria-labelledby="schedule-approval-heading"
      style={{
        marginBottom: 'var(--space-6)',
        padding: 'var(--space-5)',
        backgroundColor: 'var(--color-forest-soft)',
        border: '1px solid rgba(38, 63, 53, 0.24)',
        borderRadius: 'var(--radius-md)',
      }}
    >
      <div className="section-heading-row" style={{ marginBottom: 'var(--space-3)' }}>
        <div>
          <span className="eyebrow">Review Required</span>
          <h2 id="schedule-approval-heading" className="section-heading">
            Proposed AI Schedule Adjustments ({proposals.length})
          </h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 2 }}>
            Inspect proposed study sessions and time conflicts before committing changes to your active schedule.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {proposals.map((proposal) => {
          const id = proposal.id || proposal.proposal_id;
          const isBusy = busyId === id;
          const hasConflict = Boolean(proposal.has_conflict || proposal.conflicts?.length);
          const sessions = proposal.sessions || proposal.items || [];

          return (
            <article key={id} className="surface-paper" style={{ padding: 'var(--space-4)' }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 'var(--space-3)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
                    <span className="badge badge--forest">
                      <Sparkles size={11} /> AI Proposal
                    </span>
                    {hasConflict && (
                      <span className="badge badge--danger">
                        <AlertTriangle size={11} /> Schedule Conflict Detected
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)' }}>
                    {proposal.title || proposal.summary || 'Proposed Study Schedule'}
                  </h3>
                  {proposal.rationale && (
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 4 }}>
                      {proposal.rationale}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  <Button
                    variant="primary"
                    size="sm"
                    loading={isBusy}
                    icon={<Check size={14} />}
                    onClick={() => onApprove?.(id)}
                  >
                    Approve Plan
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={isBusy}
                    icon={<X size={14} />}
                    onClick={() => setRejectingItem(proposal)}
                  >
                    Reject
                  </Button>
                </div>
              </div>

              {hasConflict && Array.isArray(proposal.conflicts) && proposal.conflicts.length > 0 && (
                <div
                  style={{
                    marginTop: 'var(--space-3)',
                    padding: 'var(--space-2) var(--space-3)',
                    backgroundColor: 'var(--status-danger-bg)',
                    borderRadius: 'var(--radius-xs)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--status-danger)',
                  }}
                >
                  Conflicts: {proposal.conflicts.map((c) => c.message || c).join(' · ')}
                </div>
              )}

              {sessions.length > 0 && (
                <ul
                  style={{
                    listStyle: 'none',
                    margin: 'var(--space-3) 0 0',
                    padding: 0,
                    borderTop: '1px solid var(--border-hairline)',
                  }}
                >
                  {sessions.slice(0, 5).map((s, idx) => (
                    <li
                      key={s.id || idx}
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: 'var(--space-2) 0',
                        borderBottom: '1px solid var(--border-hairline)',
                        fontSize: 'var(--text-xs)',
                      }}
                    >
                      <span style={{ fontWeight: 500 }}>{s.title}</span>
                      <span style={{ color: 'var(--text-muted)', display: 'inline-flex', gap: 10 }}>
                        {s.date && <span>{formatDate(s.date)}</span>}
                        {s.start_time && <span>{formatTimeOnly(s.start_time)}</span>}
                        {s.duration_minutes && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <Clock size={11} /> {formatDuration(s.duration_minutes)}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>

      <Modal
        isOpen={Boolean(rejectingItem)}
        onClose={() => setRejectingItem(null)}
        title="Reject Proposed Schedule"
        subtitle="Optionally explain why so future AI proposals adapt better."
        size="sm"
      >
        <form onSubmit={confirmReject} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Input
            label="Reason for rejection (optional)"
            as="textarea"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Thursdays are reserved for lab work; move sessions to Saturday morning."
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button variant="secondary" onClick={() => setRejectingItem(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Reject Proposal
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}

export default ScheduleApproval;
