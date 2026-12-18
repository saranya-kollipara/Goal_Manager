import React, { useState } from 'react';
import { toISODateInput } from '../../utils/dateUtils';
import { validateFutureOrTodayDate, validateRequired } from '../../utils/validators';
import Input from '../common/Input';
import Button from '../common/Button';

const CATEGORIES = [
  'Computer Science',
  'Mathematics',
  'Data Science & AI',
  'Software Engineering',
  'Languages & Humanities',
  'Natural Sciences',
  'Exam Preparation',
  'Research & Writing',
];

export function GoalForm({
  initialValues = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Goal',
  loading = false,
  isEdit = false,
}) {
  const [form, setForm] = useState({
    title: initialValues?.title || '',
    description: initialValues?.description || '',
    category: initialValues?.category || 'Computer Science',
    priority: initialValues?.priority || 'medium',
    status: initialValues?.status || 'active',
    deadline: toISODateInput(initialValues?.deadline || initialValues?.target_date),
    estimated_hours: initialValues?.estimated_hours || '',
    generate_ai_milestones: initialValues ? false : true,
  });

  const [errors, setErrors] = useState({});

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  }

  function validate() {
    const next = {};
    const titleErr = validateRequired(form.title, 'Goal title');
    if (titleErr) next.title = titleErr;

    if (!isEdit) {
      const dateErr = validateFutureOrTodayDate(form.deadline, 'Target deadline');
      if (dateErr) next.deadline = dateErr;
    } else if (!form.deadline) {
      next.deadline = 'Target deadline is required.';
    }

    if (form.estimated_hours !== '' && Number(form.estimated_hours) <= 0) {
      next.estimated_hours = 'Estimated hours must be greater than zero.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit?.({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      priority: form.priority,
      status: form.status,
      deadline: form.deadline,
      estimated_hours: form.estimated_hours ? Number(form.estimated_hours) : undefined,
      generate_ai_milestones: !isEdit ? form.generate_ai_milestones : undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }} noValidate>
      <Input
        label="Goal title"
        name="title"
        value={form.title}
        onChange={(e) => update('title', e.target.value)}
        placeholder="e.g. Master Linear Algebra for Machine Learning"
        error={errors.title}
        required
      />

      <Input
        label="Academic objective & scope"
        name="description"
        as="textarea"
        value={form.description}
        onChange={(e) => update('description', e.target.value)}
        placeholder="Outline key textbooks, course modules, or project outcomes..."
      />

      <div className="grid-2">
        <Input
          label="Category"
          name="category"
          as="select"
          value={form.category}
          onChange={(e) => update('category', e.target.value)}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Input>

        <Input
          label="Priority tier"
          name="priority"
          as="select"
          value={form.priority}
          onChange={(e) => update('priority', e.target.value)}
        >
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </Input>
      </div>

      <div className="grid-2">
        <Input
          label="Target deadline"
          name="deadline"
          type="date"
          value={form.deadline}
          onChange={(e) => update('deadline', e.target.value)}
          error={errors.deadline}
          required
        />

        {isEdit ? (
          <Input
            label="Goal status"
            name="status"
            as="select"
            value={form.status}
            onChange={(e) => update('status', e.target.value)}
          >
            <option value="active">Active</option>
            <option value="in_progress">In Progress</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
          </Input>
        ) : (
          <Input
            label="Estimated total hours (optional)"
            name="estimated_hours"
            type="number"
            min={1}
            value={form.estimated_hours}
            onChange={(e) => update('estimated_hours', e.target.value)}
            placeholder="e.g. 40"
            error={errors.estimated_hours}
          />
        )}
      </div>

      {!isEdit && (
        <label
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 'var(--space-3)',
            padding: 'var(--space-3) var(--space-4)',
            backgroundColor: 'var(--bg-subtle)',
            border: '1px solid var(--border-hairline)',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            fontSize: 'var(--text-sm)',
          }}
        >
          <input
            type="checkbox"
            checked={form.generate_ai_milestones}
            onChange={(e) => update('generate_ai_milestones', e.target.checked)}
            style={{ marginTop: 3 }}
          />
          <span>
            <strong>Auto-decompose initial milestones with AI</strong>
            <span style={{ display: 'block', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              Ask the backend planner to draft structured milestones and starter tasks for this goal.
            </span>
          </span>
        </label>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={loading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default GoalForm;
