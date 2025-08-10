/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ValidationRule {
  type: 'required' | 'minLength' | 'maxLength' | 'email' | 'password' | 'min' | 'max';
  value?: string | number;
  message: string;
}

export interface FieldOption {
  id: string;
  label: string;
  value: string;
}

export interface DerivedFieldConfig {
  parentFields: string[];
  formula: string; // Simple formulas like "field1 + field2" or custom logic
  type: 'calculation' | 'concatenation' | 'conditional';
}

export interface FormField {
  id: string;
  type: 'text' | 'number' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'date';
  label: string;
  required: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultValue?: any;
  validationRules: ValidationRule[];
  options?: FieldOption[]; // For select, radio
  isDerived?: boolean;
  derivedConfig?: DerivedFieldConfig;
  order: number;
}

export interface FormSchema {
  id: string;
  name: string;
  fields: FormField[];
  createdAt: string;
  updatedAt: string;
}

export interface FormData {
  [fieldId: string]: any;
}

export interface FormErrors {
  [fieldId: string]: string[];
}

// Add this at the bottom of form.ts 
import { Dayjs } from 'dayjs';
export type FieldValue = string | number | boolean | null | Date | Dayjs;
