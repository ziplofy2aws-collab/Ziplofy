'use client';

import { useId } from 'react';

/** Stable associations for every shared field, including repeated forms. */
export function useFieldAccessibility(id?: string, error?: string, describedBy?: string) {
  const generatedId = useId();
  const fieldId = id || `codiic-field-${generatedId}`;
  const errorId = `${fieldId}-error`;
  const description = [describedBy, error ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  return { fieldId, errorId, description };
}
