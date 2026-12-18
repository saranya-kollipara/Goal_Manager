import React, { useId } from 'react';
import styles from './Input.module.css';

export function Input({
  label,
  id,
  name,
  type = 'text',
  as = 'input',
  value,
  onChange,
  placeholder = '',
  error = '',
  hint = '',
  required = false,
  disabled = false,
  icon = null,
  labelAction = null,
  children,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const fieldId = id || name || generatedId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;

  const controlClasses = [
    styles.control,
    as === 'textarea' ? styles.textarea : '',
    icon ? styles.withIcon : '',
    error ? styles.controlError : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className={styles.field}>
      {label && (
        <div className={styles.labelRow}>
          <label htmlFor={fieldId} className={styles.label}>
            {label}
            {required && <span className={styles.required}>*</span>}
          </label>
          {labelAction}
        </div>
      )}

      <div className={styles.controlWrap}>
        {icon && <span className={styles.icon}>{icon}</span>}
        {as === 'textarea' ? (
          <textarea
            id={fieldId}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={controlClasses}
            {...props}
          />
        ) : as === 'select' ? (
          <select
            id={fieldId}
            name={name}
            value={value}
            onChange={onChange}
            required={required}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={controlClasses}
            {...props}
          >
            {children}
          </select>
        ) : (
          <input
            id={fieldId}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={controlClasses}
            {...props}
          />
        )}
      </div>

      {error && (
        <span id={errorId} className={styles.errorText} role="alert">
          {error}
        </span>
      )}
      {!error && hint && (
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      )}
    </div>
  );
}

export default Input;
