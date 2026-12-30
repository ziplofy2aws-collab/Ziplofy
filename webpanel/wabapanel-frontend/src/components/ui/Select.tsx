'use client';
import React from 'react';
import { useFieldAccessibility } from './useFieldAccessibility';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export default function Select({ label, error, options, className = '', ...props }: SelectProps) {
  const { fieldId, errorId, description } = useFieldAccessibility(props.id, error, props['aria-describedby']);
  return (
    <div className="w-full">
      {label && <label htmlFor={fieldId} className="codiic-field-label mb-1.5 block text-[13px] font-semibold">{label}</label>}
      <select
        className={`codiic-field w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${className}`}
        {...props}
        id={fieldId}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={description}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p id={errorId} role="alert" className="codiic-field-error mt-1 text-xs">{error}</p>}
    </div>
  );
}
