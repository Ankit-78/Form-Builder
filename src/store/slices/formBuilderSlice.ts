import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FormField, FormSchema, ValidationRule, FieldOption, DerivedFieldConfig } from '../../types/form';
import { v4 as uuidv4 } from 'uuid';

interface FormBuilderState {
  currentForm: Omit<FormSchema, 'id' | 'createdAt' | 'updatedAt'> | null;
  selectedFieldId: string | null;
  draggedFieldId: string | null;
}

const initialState: FormBuilderState = {
  currentForm: null,
  selectedFieldId: null,
  draggedFieldId: null,
};

const formBuilderSlice = createSlice({
  name: 'formBuilder',
  initialState,
  reducers: {
    initializeForm: (state) => {
      state.currentForm = {
        name: '',
        fields: [],
      };
      state.selectedFieldId = null;
    },
    updateFormName: (state, action: PayloadAction<string>) => {
      if (state.currentForm) {
        state.currentForm.name = action.payload;
      }
    },
    addField: (state, action: PayloadAction<FormField['type']>) => {
      if (!state.currentForm) return;
      
      const newField: FormField = {
        id: uuidv4(),
        type: action.payload,
        label: `${action.payload.charAt(0).toUpperCase() + action.payload.slice(1)} Field`,
        required: false,
        validationRules: [],
        order: state.currentForm.fields.length,
      };

      if (action.payload === 'select' || action.payload === 'radio') {
        newField.options = [
          { id: uuidv4(), label: 'Option 1', value: 'option1' },
          { id: uuidv4(), label: 'Option 2', value: 'option2' },
        ];
      }

      state.currentForm.fields.push(newField);
      state.selectedFieldId = newField.id;
    },
    updateField: (state, action: PayloadAction<{ fieldId: string; updates: Partial<FormField> }>) => {
      if (!state.currentForm) return;
      
      const fieldIndex = state.currentForm.fields.findIndex(f => f.id === action.payload.fieldId);
      if (fieldIndex !== -1) {
        state.currentForm.fields[fieldIndex] = {
          ...state.currentForm.fields[fieldIndex],
          ...action.payload.updates,
        };
      }
    },
    deleteField: (state, action: PayloadAction<string>) => {
      if (!state.currentForm) return;
      
      state.currentForm.fields = state.currentForm.fields.filter(f => f.id !== action.payload);
      if (state.selectedFieldId === action.payload) {
        state.selectedFieldId = null;
      }
    },
    reorderFields: (state, action: PayloadAction<{ fromIndex: number; toIndex: number }>) => {
      if (!state.currentForm) return;
      
      const { fromIndex, toIndex } = action.payload;
      const fields = [...state.currentForm.fields];
      const [moved] = fields.splice(fromIndex, 1);
      fields.splice(toIndex, 0, moved);
      
      // Update order values
      fields.forEach((field, index) => {
        field.order = index;
      });
      
      state.currentForm.fields = fields;
    },
    selectField: (state, action: PayloadAction<string | null>) => {
      state.selectedFieldId = action.payload;
    },
    addValidationRule: (state, action: PayloadAction<{ fieldId: string; rule: ValidationRule }>) => {
      if (!state.currentForm) return;
      
      const fieldIndex = state.currentForm.fields.findIndex(f => f.id === action.payload.fieldId);
      if (fieldIndex !== -1) {
        state.currentForm.fields[fieldIndex].validationRules.push(action.payload.rule);
      }
    },
    removeValidationRule: (state, action: PayloadAction<{ fieldId: string; ruleIndex: number }>) => {
      if (!state.currentForm) return;
      
      const fieldIndex = state.currentForm.fields.findIndex(f => f.id === action.payload.fieldId);
      if (fieldIndex !== -1) {
        state.currentForm.fields[fieldIndex].validationRules.splice(action.payload.ruleIndex, 1);
      }
    },
    addFieldOption: (state, action: PayloadAction<{ fieldId: string; option: FieldOption }>) => {
      if (!state.currentForm) return;
      
      const fieldIndex = state.currentForm.fields.findIndex(f => f.id === action.payload.fieldId);
      if (fieldIndex !== -1 && state.currentForm.fields[fieldIndex].options) {
        state.currentForm.fields[fieldIndex].options!.push(action.payload.option);
      }
    },
    updateFieldOption: (state, action: PayloadAction<{ fieldId: string; optionId: string; updates: Partial<FieldOption> }>) => {
      if (!state.currentForm) return;
      
      const fieldIndex = state.currentForm.fields.findIndex(f => f.id === action.payload.fieldId);
      if (fieldIndex !== -1 && state.currentForm.fields[fieldIndex].options) {
        const optionIndex = state.currentForm.fields[fieldIndex].options!.findIndex(o => o.id === action.payload.optionId);
        if (optionIndex !== -1) {
          state.currentForm.fields[fieldIndex].options![optionIndex] = {
            ...state.currentForm.fields[fieldIndex].options![optionIndex],
            ...action.payload.updates,
          };
        }
      }
    },
    removeFieldOption: (state, action: PayloadAction<{ fieldId: string; optionId: string }>) => {
      if (!state.currentForm) return;
      
      const fieldIndex = state.currentForm.fields.findIndex(f => f.id === action.payload.fieldId);
      if (fieldIndex !== -1 && state.currentForm.fields[fieldIndex].options) {
        state.currentForm.fields[fieldIndex].options = 
          state.currentForm.fields[fieldIndex].options!.filter(o => o.id !== action.payload.optionId);
      }
    },
    setDerivedField: (state, action: PayloadAction<{ fieldId: string; config: DerivedFieldConfig }>) => {
      if (!state.currentForm) return;
      
      const fieldIndex = state.currentForm.fields.findIndex(f => f.id === action.payload.fieldId);
      if (fieldIndex !== -1) {
        state.currentForm.fields[fieldIndex].isDerived = true;
        state.currentForm.fields[fieldIndex].derivedConfig = action.payload.config;
      }
    },
    removeDerivedField: (state, action: PayloadAction<string>) => {
      if (!state.currentForm) return;
      
      const fieldIndex = state.currentForm.fields.findIndex(f => f.id === action.payload);
      if (fieldIndex !== -1) {
        state.currentForm.fields[fieldIndex].isDerived = false;
        delete state.currentForm.fields[fieldIndex].derivedConfig;
      }
    },
    clearForm: (state) => {
      state.currentForm = null;
      state.selectedFieldId = null;
    },
    loadForm: (state, action: PayloadAction<FormSchema>) => {
      state.currentForm = {
        name: action.payload.name,
        fields: action.payload.fields,
      };
      state.selectedFieldId = null;
    },
  },
});

export const {
  initializeForm,
  updateFormName,
  addField,
  updateField,
  deleteField,
  reorderFields,
  selectField,
  addValidationRule,
  removeValidationRule,
  addFieldOption,
  updateFieldOption,
  removeFieldOption,
  setDerivedField,
  removeDerivedField,
  clearForm,
  loadForm,
} = formBuilderSlice.actions;

export default formBuilderSlice.reducer;