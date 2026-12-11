import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { AlertCircle } from "lucide-react";
import { cx } from "../lib/format";

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export function Field({ id, label, required, error, hint, children }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}{" "}
        {required && (
          <span aria-hidden="true" className="field-required">
            *
          </span>
        )}
        {required && <span className="sr-only">(required)</span>}
      </label>
      {children}
      {error ? (
        <span id={`${id}-error`} className="field-error" role="alert">
          <AlertCircle size={15} aria-hidden="true" /> {error}
        </span>
      ) : hint ? (
        <span id={`${id}-hint`} className="field-hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  error?: string;
  hasHint?: boolean;
}

export function Input({ id, error, hasHint, className, ...props }: InputProps) {
  const describedBy = [error ? `${id}-error` : null, hasHint && !error ? `${id}-hint` : null]
    .filter(Boolean)
    .join(" ");
  return (
    <input
      id={id}
      className={cx("input", className)}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy || undefined}
      required={props.required}
      {...props}
    />
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  error?: string;
  hasHint?: boolean;
}

export function Textarea({ id, error, hasHint, className, ...props }: TextareaProps) {
  const describedBy = [error ? `${id}-error` : null, hasHint && !error ? `${id}-hint` : null]
    .filter(Boolean)
    .join(" ");
  return (
    <textarea
      id={id}
      className={cx("input", className)}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy || undefined}
      {...props}
    />
  );
}
