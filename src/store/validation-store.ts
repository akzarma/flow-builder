import { create } from 'zustand';
import type { ValidationError } from '../types/flow';

interface ValidationStore {
  errors: ValidationError[];
  isValid: boolean;
  setErrors: (errors: ValidationError[]) => void;
}

export const useValidationStore = create<ValidationStore>((set) => ({
  errors: [],
  isValid: true,

  setErrors: (errors) => {
    set({
      errors,
      isValid: errors.filter((e) => e.type === 'error').length === 0,
    });
  },
}));

// Standalone selectors — use these outside of store to avoid new reference issues
export function getFieldError(
  errors: ValidationError[],
  nodeId: string,
  field: string
): ValidationError | undefined {
  return errors.find((e) => e.nodeId === nodeId && e.field === field);
}
