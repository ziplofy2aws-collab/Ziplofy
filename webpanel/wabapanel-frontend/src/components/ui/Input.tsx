'use client';
import React from 'react';
import { useFieldAccessibility } from './useFieldAccessibility';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export default function Input({ label, error, icon, className = '', ...props }: InputProps) {
  const { fieldId, errorId, description } = useFieldAccessibility(props.id, error, props['aria-describedby']);
  return (
    <div className="w-full">
      {label && <label htmlFor={fieldId} className="codiic-field-label mb-1.5 block text-[13px] font-semibold">{label}</label>}
      <div className="relative">
        {icon && <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#8a9a93]">{icon}</div>}
        <input
          className={`codiic-field w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${icon ? 'pl-10' : ''} ${className}`}
          {...props}
          id={fieldId}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={description}
        />
      </div>
      {error && <p id={errorId} role="alert" className="codiic-field-error mt-1 text-xs">{error}</p>}
    </div>
  );
}
