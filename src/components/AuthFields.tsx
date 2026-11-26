import { useState, type FocusEvent, type ReactNode } from 'react'

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FieldProps = {
  value: string
  onChange: (value: string) => void
  error?: string
  /** Fired when focus enters / leaves the whole field (moving between its own controls doesn't count). */
  onFocusChange?: (focused: boolean) => void
}

const focusHandlers = (onFocusChange?: (focused: boolean) => void) =>
  onFocusChange && {
    onFocus: () => onFocusChange(true),
    onBlur: (e: FocusEvent<HTMLDivElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onFocusChange(false)
    },
  }

export function EmailField({ value, onChange, error, onFocusChange }: FieldProps) {
  return (
    <div className="field" {...focusHandlers(onFocusChange)}>
      <label htmlFor="email" className="field__label">Email address</label>
      <div className={`input ${error ? 'input--error' : ''}`}>
        <MailIcon />
        <input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? 'email-error' : undefined}
        />
      </div>
      {error && <p id="email-error" className="field__error">{error}</p>}
    </div>
  )
}

export function PasswordField({
  value,
  onChange,
  error,
  autoComplete,
  hint,
  labelAction,
  onFocusChange,
  onVisibleChange,
  id = 'password',
  label = 'Password',
  placeholder = 'Enter your password',
}: FieldProps & {
  autoComplete: 'current-password' | 'new-password'
  id?: string
  label?: string
  placeholder?: string
  hint?: string
  labelAction?: ReactNode
  onVisibleChange?: (visible: boolean) => void
}) {
  const [visible, setVisible] = useState(false)
  const toggle = () => {
    setVisible(!visible)
    onVisibleChange?.(!visible)
  }
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div className="field" {...focusHandlers(onFocusChange)}>
      <div className="field__row">
        <label htmlFor={id} className="field__label">{label}</label>
        {labelAction}
      </div>
      <div className={`input ${error ? 'input--error' : ''}`}>
        <LockIcon />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={describedBy}
        />
        <button
          type="button"
          className="input__icon-btn"
          onClick={toggle}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} className="field__error">{error}</p>
      ) : (
        hint && <p id={`${id}-hint`} className="field__hint">{hint}</p>
      )}
    </div>
  )
}

export function OrDivider() {
  return <div className="divider"><span>or</span></div>
}

const iconProps = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

function MailIcon() {
  return (
    <svg {...iconProps} className="input__icon">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg {...iconProps} className="input__icon">
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <path d="M12 14.5v2" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg {...iconProps}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg {...iconProps}>
      <path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.8 3.6M6.5 7.2C4 8.9 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.3-1.1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="m3 3 18 18" />
    </svg>
  )
}

export function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A11.9 11.9 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  )
}
