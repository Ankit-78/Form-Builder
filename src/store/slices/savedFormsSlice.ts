import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FormSchema } from '../../types/form';
import { v4 as uuidv4 } from 'uuid';

interface SavedFormsState {
  forms: FormSchema[];
  loading: boolean;
}

const initialState: SavedFormsState = {
  forms: [],
  loading: false,
};

// Local storage helpers
const STORAGE_KEY = 'form-builder-saved-forms';

const loadFromStorage = (): FormSchema[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveToStorage = (forms: FormSchema[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(forms));
  } catch (error) {
    console.error('Failed to save forms to localStorage:', error);
  }
};

const savedFormsSlice = createSlice({
  name: 'savedForms',
  initialState,
  reducers: {
    loadSavedForms: (state) => {
      state.loading = true;
      state.forms = loadFromStorage();
      state.loading = false;
    },
    saveForm: (state, action: PayloadAction<Omit<FormSchema, 'id' | 'createdAt' | 'updatedAt'>>) => {
      const now = new Date().toISOString();
      const newForm: FormSchema = {
        ...action.payload,
        id: uuidv4(),
        createdAt: now,
        updatedAt: now,
      };
      
      state.forms.push(newForm);
      saveToStorage(state.forms);
    },
    updateSavedForm: (state, action: PayloadAction<{ id: string; updates: Partial<FormSchema> }>) => {
      const { id, updates } = action.payload;
      const formIndex = state.forms.findIndex(f => f.id === id);
      
      if (formIndex !== -1) {
        state.forms[formIndex] = {
          ...state.forms[formIndex],
          ...updates,
          updatedAt: new Date().toISOString(),
        };
        saveToStorage(state.forms);
      }
    },
    deleteSavedForm: (state, action: PayloadAction<string>) => {
      state.forms = state.forms.filter(f => f.id !== action.payload);
      saveToStorage(state.forms);
    },
    duplicateForm: (state, action: PayloadAction<string>) => {
      const formToDuplicate = state.forms.find(f => f.id === action.payload);
      if (formToDuplicate) {
        const now = new Date().toISOString();
        const duplicatedForm: FormSchema = {
          ...formToDuplicate,
          id: uuidv4(),
          name: `${formToDuplicate.name} (Copy)`,
          createdAt: now,
          updatedAt: now,
        };
        
        state.forms.push(duplicatedForm);
        saveToStorage(state.forms);
      }
    },
  },
});

export const {
  loadSavedForms,
  saveForm,
  updateSavedForm,
  deleteSavedForm,
  duplicateForm,
} = savedFormsSlice.actions;

export default savedFormsSlice.reducer;