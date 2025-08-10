/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FormSchema, FormData, FormErrors } from '../../types/form';

interface PreviewState {
  currentForm: FormSchema | null;
  formData: FormData;
  errors: FormErrors;
  isSubmitting: boolean;
}

const initialState: PreviewState = {
  currentForm: null,
  formData: {},
  errors: {},
  isSubmitting: false,
};

const previewSlice = createSlice({
  name: 'preview',
  initialState,
  reducers: {
    setPreviewForm: (state, action: PayloadAction<FormSchema>) => {
      state.currentForm = action.payload;
      state.formData = {};
      state.errors = {};
      
      action.payload.fields.forEach(field => {
        if (field.defaultValue !== undefined) {
          state.formData[field.id] = field.defaultValue;
        }
      });
    },
    updateFormData: (state, action: PayloadAction<{ fieldId: string; value: any }>) => {
      const { fieldId, value } = action.payload;
      state.formData[fieldId] = value;
      
      if (state.errors[fieldId]) {
        delete state.errors[fieldId];
      }
      
      if (state.currentForm) {
        state.currentForm.fields
          .filter(field => field.isDerived && field.derivedConfig?.parentFields.includes(fieldId))
          .forEach(derivedField => {
            const derivedValue = calculateDerivedValue(derivedField, state.formData, state.currentForm!.fields);
            if (derivedValue !== undefined) {
              state.formData[derivedField.id] = derivedValue;
            }
          });
      }
    },
    setFieldError: (state, action: PayloadAction<{ fieldId: string; errors: string[] }>) => {
      const { fieldId, errors } = action.payload;
      if (errors.length > 0) {
        state.errors[fieldId] = errors;
      } else if (state.errors[fieldId]) {
        delete state.errors[fieldId];
      }
    },
    validateField: (state, action: PayloadAction<string>) => {
      const fieldId = action.payload;
      const field = state.currentForm?.fields.find(f => f.id === fieldId);
      
      if (!field) return;
      
      const value = state.formData[fieldId];
      const errors = validateFieldValue(field, value);
      
      if (errors.length > 0) {
        state.errors[fieldId] = errors;
      } else if (state.errors[fieldId]) {
        delete state.errors[fieldId];
      }
    },
    validateAllFields: (state) => {
      if (!state.currentForm) return;
      
      const newErrors: FormErrors = {};
      
      state.currentForm.fields.forEach(field => {
        const value = state.formData[field.id];
        const fieldErrors = validateFieldValue(field, value);
        
        if (fieldErrors.length > 0) {
          newErrors[field.id] = fieldErrors;
        }
      });
      
      state.errors = newErrors;
    },
    clearPreviewForm: (state) => {
      state.currentForm = null;
      state.formData = {};
      state.errors = {};
      state.isSubmitting = false;
    },
    setSubmitting: (state, action: PayloadAction<boolean>) => {
      state.isSubmitting = action.payload;
    },
  },
});

const validateFieldValue = (field: any, value: any): string[] => {
  const errors: string[] = [];
  
  field.validationRules.forEach((rule: any) => {
    switch (rule.type) {
      case 'required':
        if (!value || (typeof value === 'string' && value.trim() === '')) {
          errors.push(rule.message || `${field.label} is required`);
        }
        break;
      case 'minLength':
        if (value && typeof value === 'string' && value.length < rule.value) {
          errors.push(rule.message || `${field.label} must be at least ${rule.value} characters`);
        }
        break;
      case 'maxLength':
        if (value && typeof value === 'string' && value.length > rule.value) {
          errors.push(rule.message || `${field.label} must be no more than ${rule.value} characters`);
        }
        break;
      case 'email':
        if (value && typeof value === 'string') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            errors.push(rule.message || `${field.label} must be a valid email address`);
          }
        }
        break;
      case 'password':
        if (value && typeof value === 'string') {
          if (value.length < 8 || !/\d/.test(value)) {
            errors.push(rule.message || `${field.label} must be at least 8 characters and contain a number`);
          }
        }
        break;
      case 'min':
        if (value !== undefined && value !== null && Number(value) < rule.value) {
          errors.push(rule.message || `${field.label} must be at least ${rule.value}`);
        }
        break;
      case 'max':
        if (value !== undefined && value !== null && Number(value) > rule.value) {
          errors.push(rule.message || `${field.label} must be no more than ${rule.value}`);
        }
        break;
    }
  });
  
  return errors;
};

const calculateDerivedValue = (derivedField: any, formData: FormData, allFields: any[]): any => {
  const { derivedConfig } = derivedField;
  if (!derivedConfig) return undefined;
  
  try {
    switch (derivedConfig.type) {
      case 'calculation': {
        let formula = derivedConfig.formula;
        derivedConfig.parentFields.forEach((fieldId: string) => {
          const value = formData[fieldId] || 0;
          formula = formula.replace(new RegExp(fieldId, 'g'), String(value));
        });
        
        return eval(formula);
      }
      case 'concatenation': {
        return derivedConfig.parentFields
          .map((fieldId: string) => formData[fieldId] || '')
          .join(' ');
      }
      case 'conditional': {
        const parentField = derivedConfig.parentFields[0];
        const parentValue = formData[parentField];
        
        if (derivedConfig.formula.includes('age')) {
          const birthDate = new Date(parentValue);
          const today = new Date();
          let age = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();
          
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
          }
          
          return age;
        }
        
        return parentValue;
      }
      default:
        return undefined;
    }
  } catch (error) {
    console.error('Error calculating derived value:', error);
    return undefined;
  }
};

export const {
  setPreviewForm,
  updateFormData,
  setFieldError,
  validateField,
  validateAllFields,
  clearPreviewForm,
  setSubmitting,
} = previewSlice.actions;

export default previewSlice.reducer;