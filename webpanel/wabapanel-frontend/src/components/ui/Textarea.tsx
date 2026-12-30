'use client';
import React from 'react';
import { useFieldAccessibility } from './useFieldAccessibility';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export default function Textarea({ label, error, className = '', ...props }: TextareaProps) {
  const { fieldId, errorId, description } = useFieldAccessibility(props.id, error, props['aria-describedby']);
  return (
    <div className="w-full">
      {label && <label htmlFor={fieldId} className="codiic-field-label block text-sm font-medium mb-1">{label}</label>}
      <textarea
        className={`codiic-field w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${className}`}
        rows={4}
        {...props}
        id={fieldId}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={description}
      />
      {error && <p id={errorId} role="alert" className="codiic-field-error mt-1 text-xs">{error}</p>}
    </div>
  );
}
