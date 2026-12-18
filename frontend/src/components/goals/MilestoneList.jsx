import React, { useState } from 'react';
import { CheckCircle2, Circle, Clock, Plus, Trash2 } from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';
import { formatDuration } from '../../utils/formatters';
import Button from '../common/Button';
import Input from '../common/Input';

export function MilestoneList({
  milestones = [],
  onAddMilestone,
  onDeleteMilestone,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  busy = false,
}) {
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneDue, setMilestoneDue] = useState('');

  const [addingTaskFor, setAddingTaskFor] = useState(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDuration, setTaskDuration] = useState('45');

  async function handleCreateMilestone(e) {
    e.preventDefault();
    if (!milestoneTitle.trim()) return;
    await onAddMilestone?.({
      title: milestoneTitle.trim(),
      due_date: milestoneDue || undefined,
    });
    setMilestoneTitle('');
    setMilestoneDue('');
    setShowAddMilestone(false);
  }

  async function handleCreateTask(e, milestoneId) {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    await onAddTask?.(milestoneId, {
      title: taskTitle.trim(),
      estimated_minutes: Number(taskDuration) || 30,
    });
    setTaskTitle('');
    setTaskDuration('45');
    setAddingTaskFor(null);
  }

  return (
    <section aria-labelledby="milestones-heading">
      <div className="section-heading-row">
        <div>
          <h2 id="milestones-heading" className="section-heading">
            Milestones &amp; Study Tasks
          </h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
            Check off tasks to synchronize goal progress with the backend.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<Plus size={14} />}
          onClick={() => setShowAddMilestone((v) => !v)}
        >
          Add Milestone
        </Button>
      </div>

      {showAddMilestone && (
        <form
          onSubmit={handleCreateMilestone}
          className="surface-paper"
          style={{
            padding: 'var(--space-4)',
            marginBottom: 'var(--space-5)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
          }}
        >
          <div className="grid-2">
            <Input
              label="Milestone title"
              value={milestoneTitle}
              onChange={(e) => setMilestoneTitle(e.target.value)}
              placeholder="e.g. Eigenvalues & Spectral Decomposition"
              required
            />
            <Input
              label="Target date (optional)"
              type="date"
              value={milestoneDue}
              onChange={(e) => setMilestoneDue(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button variant="ghost" size="sm" onClick={() => setShowAddMilestone(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={busy}>
              Save Milestone
            </Button>
          </div>
        </form>
      )}

      {milestones.length === 0 ? (
        <div className="state-panel">
          <h3 className="state-panel__title">No milestones structured yet</h3>
          <p className="state-panel__body">
            Break this learning goal into sequential milestones and concrete study tasks.
          </p>
          <Button variant="primary" size="sm" onClick={() => setShowAddMilestone(true)}>
            Create First Milestone
          </Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {milestones.map((ms, index) => {
            const msId = ms.id || ms.milestone_id;
            const tasks = ms.tasks || [];
            const doneCount = tasks.filter((t) => t.completed || t.status === 'completed').length;

            return (
              <div key={msId} className="surface-paper" style={{ padding: 'var(--space-5)' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 'var(--space-3)',
                    paddingBottom: 'var(--space-3)',
                    borderBottom: '1px solid var(--border-hairline)',
                  }}
                >
                  <div>
                    <span className="eyebrow">Milestone {String(index + 1).padStart(2, '0')}</span>
                    <h3
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: 'var(--text-lg)',
                        marginTop: 2,
                      }}
                    >
                      {ms.title}
                    </h3>
                    <div
                      style={{
                        fontSize: 'var(--text-xs)',
                        color: 'var(--text-muted)',
                        marginTop: 4,
                        display: 'flex',
                        gap: 'var(--space-3)',
                      }}
                    >
                      <span>
                        {doneCount}/{tasks.length} tasks done
                      </span>
                      {(ms.due_date || ms.deadline) && (
                        <span>Due {formatDate(ms.due_date || ms.deadline)}</span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Plus size={14} />}
                      onClick={() => setAddingTaskFor(addingTaskFor === msId ? null : msId)}
                    >
                      Task
                    </Button>
                    {onDeleteMilestone && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete milestone ${ms.title}`}
                        onClick={() => onDeleteMilestone(msId)}
                        icon={<Trash2 size={14} color="var(--status-danger)" />}
                      />
                    )}
                  </div>
                </div>

                {addingTaskFor === msId && (
                  <form
                    onSubmit={(e) => handleCreateTask(e, msId)}
                    style={{
                      padding: 'var(--space-3)',
                      marginTop: 'var(--space-3)',
                      backgroundColor: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 'var(--space-3)',
                      alignItems: 'flex-end',
                    }}
                  >
                    <div style={{ flex: '1 1 240px' }}>
                      <Input
                        label="Task description"
                        value={taskTitle}
                        onChange={(e) => setTaskTitle(e.target.value)}
                        placeholder="e.g. Solve Problem Set 3 exercises"
                        required
                      />
                    </div>
                    <div style={{ width: 120 }}>
                      <Input
                        label="Minutes"
                        type="number"
                        min={5}
                        max={480}
                        value={taskDuration}
                        onChange={(e) => setTaskDuration(e.target.value)}
                      />
                    </div>
                    <Button type="submit" variant="primary" size="sm" loading={busy}>
                      Add
                    </Button>
                  </form>
                )}

                {tasks.length === 0 ? (
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-3)' }}>
                    No tasks added to this milestone yet.
                  </p>
                ) : (
                  <ul style={{ listStyle: 'none', margin: 'var(--space-3) 0 0', padding: 0 }}>
                    {tasks.map((task) => {
                      const taskId = task.id || task.task_id;
                      const isDone = Boolean(task.completed || task.status === 'completed');
                      return (
                        <li
                          key={taskId}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 'var(--space-3)',
                            padding: 'var(--space-2) 0',
                            borderBottom: '1px solid var(--border-hairline)',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => onToggleTask?.(task, msId)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 'var(--space-3)',
                              background: 'transparent',
                              border: 0,
                              padding: 0,
                              textAlign: 'left',
                              cursor: 'pointer',
                              flex: 1,
                              color: isDone ? 'var(--text-muted)' : 'var(--text-primary)',
                            }}
                          >
                            {isDone ? (
                              <CheckCircle2 size={17} color="var(--color-forest)" />
                            ) : (
                              <Circle size={17} color="var(--text-muted)" />
                            )}
                            <span
                              style={{
                                fontSize: 'var(--text-sm)',
                                textDecoration: isDone ? 'line-through' : 'none',
                              }}
                            >
                              {task.title}
                            </span>
                          </button>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                            {(task.estimated_minutes || task.duration_minutes) && (
                              <span
                                className="tabular-nums"
                                style={{
                                  fontSize: 'var(--text-xs)',
                                  color: 'var(--text-muted)',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                }}
                              >
                                <Clock size={12} />
                                {formatDuration(task.estimated_minutes || task.duration_minutes)}
                              </span>
                            )}
                            {onDeleteTask && (
                              <button
                                type="button"
                                onClick={() => onDeleteTask(taskId, msId)}
                                aria-label={`Delete task ${task.title}`}
                                style={{
                                  background: 'transparent',
                                  border: 0,
                                  color: 'var(--text-muted)',
                                  cursor: 'pointer',
                                  padding: 4,
                                }}
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MilestoneList;
