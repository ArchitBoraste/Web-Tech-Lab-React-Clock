import { useId } from "react";

/* The three control primitives the settings panel is built from. Each one
   is a real form control underneath, so keyboard and screen readers get
   the behaviour for free. */

export function Toggle({ label, hint, checked, onChange, disabled = false }) {
  const id = useId();

  return (
    <div className={`control control-toggle ${disabled ? "is-disabled" : ""}`}>
      <label className="control-label" htmlFor={id}>
        <span>{label}</span>
        {hint && <span className="control-hint">{hint}</span>}
      </label>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className="switch"
        disabled={disabled}
        onClick={() => onChange(!checked)}
      >
        <span className="switch-knob" />
      </button>
    </div>
  );
}

export function Segmented({ label, value, options, onChange, compact = false }) {
  return (
    <div className={`control control-segmented ${compact ? "is-compact" : ""}`}>
      {label && <span className="control-label">{label}</span>}
      <div className="segmented" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`segment ${value === option.value ? "is-active" : ""}`}
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}
