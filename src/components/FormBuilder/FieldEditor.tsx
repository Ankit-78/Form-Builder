/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  FormControlLabel,
  Switch,
  Button,
  Divider,
  IconButton,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  alpha,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  Functions as FunctionsIcon,
} from '@mui/icons-material';
import { type DerivedFieldConfig, type FieldOption, type FormField, type ValidationRule } from '../../types/form';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import {useAppSelector} from '../../hooks/useAppSelector'
import {
  updateField,
  addValidationRule,
  removeValidationRule,
  addFieldOption,
  updateFieldOption,
  removeFieldOption,
  setDerivedField,
  removeDerivedField,
} from '../../store/slices/formBuilderSlice';
import { v4 as uuidv4 } from 'uuid';

interface FieldEditorProps {
  field: FormField;
}

const FieldEditor: React.FC<FieldEditorProps> = ({ field }) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { currentForm } = useAppSelector(state => state.formBuilder);
  
  const [validationDialogOpen, setValidationDialogOpen] = useState(false);
  const [derivedDialogOpen, setDerivedDialogOpen] = useState(false);
  const [newValidationRule, setNewValidationRule] = useState<Partial<ValidationRule>>({
    type: 'required',
    message: '',
  });
  const [newDerivedConfig, setNewDerivedConfig] = useState<Partial<DerivedFieldConfig>>({
    parentFields: [],
    formula: '',
    type: 'calculation',
  });

  const handleFieldUpdate = (updates: Partial<FormField>) => {
    dispatch(updateField({ fieldId: field.id, updates }));
  };

  const handleAddValidationRule = () => {
    if (!newValidationRule.type) return;
    
    const rule: ValidationRule = {
      type: newValidationRule.type as ValidationRule['type'],
      value: newValidationRule.value,
      message: newValidationRule.message || `${field.label} validation failed`,
    };
    
    dispatch(addValidationRule({ fieldId: field.id, rule }));
    setValidationDialogOpen(false);
    setNewValidationRule({ type: 'required', message: '' });
  };

  const handleRemoveValidationRule = (ruleIndex: number) => {
    dispatch(removeValidationRule({ fieldId: field.id, ruleIndex }));
  };

  const handleAddFieldOption = () => {
    const option: FieldOption = {
      id: uuidv4(),
      label: `Option ${(field.options?.length || 0) + 1}`,
      value: `option${(field.options?.length || 0) + 1}`,
    };
    
    dispatch(addFieldOption({ fieldId: field.id, option }));
  };

  const handleUpdateFieldOption = (optionId: string, updates: Partial<FieldOption>) => {
    dispatch(updateFieldOption({ fieldId: field.id, optionId, updates }));
  };

  const handleRemoveFieldOption = (optionId: string) => {
    dispatch(removeFieldOption({ fieldId: field.id, optionId }));
  };

  const handleSetDerivedField = () => {
    if (!newDerivedConfig.parentFields?.length || !newDerivedConfig.formula) return;
    
    const config: DerivedFieldConfig = {
      parentFields: newDerivedConfig.parentFields,
      formula: newDerivedConfig.formula,
      type: newDerivedConfig.type as DerivedFieldConfig['type'],
    };
    
    dispatch(setDerivedField({ fieldId: field.id, config }));
    setDerivedDialogOpen(false);
  };

  const handleRemoveDerivedField = () => {
    dispatch(removeDerivedField(field.id));
  };

  const availableParentFields = currentForm?.fields.filter(f => f.id !== field.id && !f.isDerived) || [];

  return (
    <Paper sx={{ p: 3, maxHeight: 'calc(100vh - 200px)', overflow: 'auto' }}>
      <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
        Edit Field: {field.label}
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Basic Settings */}
        <Box>
          <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
            Basic Settings
          </Typography>
          
          <TextField
            fullWidth
            label="Field Label"
            value={field.label}
            onChange={(e) => handleFieldUpdate({ label: e.target.value })}
            sx={{ mb: 2 }}
          />
          
          <FormControlLabel
            control={
              <Switch
                checked={field.required}
                onChange={(e) => handleFieldUpdate({ required: e.target.checked })}
              />
            }
            label="Required field"
            sx={{ mb: 2 }}
          />
          
          {field.type !== 'checkbox' && (
            <TextField
              fullWidth
              label="Default Value"
              value={field.defaultValue || ''}
              onChange={(e) => handleFieldUpdate({ defaultValue: e.target.value })}
              helperText="Initial value for this field"
            />
          )}
        </Box>

        <Divider />

        {/* Field Options (for select and radio) */}
        {(field.type === 'select' || field.type === 'radio') && (
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Options
              </Typography>
              <Button
                startIcon={<AddIcon />}
                onClick={handleAddFieldOption}
                size="small"
              >
                Add Option
              </Button>
            </Box>
            
            <List>
              {field.options?.map((option, index) => (
                <ListItem key={option.id} sx={{ px: 0 }}>
                  <Box sx={{ display: 'flex', gap: 2, width: '100%' }}>
                    <TextField
                      size="small"
                      label="Label"
                      value={option.label}
                      onChange={(e) => handleUpdateFieldOption(option.id, { label: e.target.value })}
                      sx={{ flex: 1 }}
                    />
                    <TextField
                      size="small"
                      label="Value"
                      value={option.value}
                      onChange={(e) => handleUpdateFieldOption(option.id, { value: e.target.value })}
                      sx={{ flex: 1 }}
                    />
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveFieldOption(option.id)}
                      disabled={(field.options?.length || 0) <= 1}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </ListItem>
              ))}
            </List>
          </Box>
        )}

        <Divider />

        {/* Validation Rules */}
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Validation Rules ({field.validationRules.length})
            </Typography>
            <Button
              startIcon={<AddIcon />}
              onClick={() => setValidationDialogOpen(true)}
              size="small"
            >
              Add Rule
            </Button>
          </Box>
          
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {field.validationRules.map((rule, index) => (
              <Chip
                key={index}
                label={`${rule.type}${rule.value ? `: ${rule.value}` : ''}`}
                onDelete={() => handleRemoveValidationRule(index)}
                color="primary"
                size="small"
              />
            ))}
            {field.validationRules.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No validation rules added
              </Typography>
            )}
          </Box>
        </Box>

        <Divider />

        {/* Derived Field */}
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Derived Field
            </Typography>
            {field.isDerived ? (
              <Button
                startIcon={<DeleteIcon />}
                onClick={handleRemoveDerivedField}
                size="small"
                color="error"
              >
                Remove
              </Button>
            ) : (
              <Button
                startIcon={<FunctionsIcon />}
                onClick={() => setDerivedDialogOpen(true)}
                size="small"
                disabled={availableParentFields.length === 0}
              >
                Make Derived
              </Button>
            )}
          </Box>
          
          {field.isDerived && field.derivedConfig && (
            <Paper sx={{ p: 2, backgroundColor: alpha(theme.palette.secondary.main, 0.05) }}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Type:</strong> {field.derivedConfig.type}
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Parent Fields:</strong> {field.derivedConfig.parentFields.join(', ')}
              </Typography>
              <Typography variant="body2">
                <strong>Formula:</strong> {field.derivedConfig.formula}
              </Typography>
            </Paper>
          )}
          
          {!field.isDerived && availableParentFields.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              No parent fields available. Add other fields first.
            </Typography>
          )}
        </Box>
      </Box>

      {/* Validation Rule Dialog */}
      <Dialog open={validationDialogOpen} onClose={() => setValidationDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Validation Rule</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Validation Type</InputLabel>
              <Select
                value={newValidationRule.type}
                label="Validation Type"
                onChange={(e) => setNewValidationRule({ ...newValidationRule, type: e.target.value as ValidationRule['type'] })}
              >
                <MenuItem value="required">Required</MenuItem>
                <MenuItem value="minLength">Minimum Length</MenuItem>
                <MenuItem value="maxLength">Maximum Length</MenuItem>
                <MenuItem value="email">Email Format</MenuItem>
                <MenuItem value="password">Password Rule</MenuItem>
                {field.type === 'number' && (
                  <>
                    <MenuItem value="min">Minimum Value</MenuItem>
                    <MenuItem value="max">Maximum Value</MenuItem>
                  </>
                )}
              </Select>
            </FormControl>
            
            {(newValidationRule.type === 'minLength' || 
              newValidationRule.type === 'maxLength' ||
              newValidationRule.type === 'min' ||
              newValidationRule.type === 'max') && (
              <TextField
                fullWidth
                label="Value"
                type="number"
                value={newValidationRule.value || ''}
                onChange={(e) => setNewValidationRule({ ...newValidationRule, value: Number(e.target.value) })}
              />
            )}
            
            <TextField
              fullWidth
              label="Error Message"
              value={newValidationRule.message}
              onChange={(e) => setNewValidationRule({ ...newValidationRule, message: e.target.value })}
              helperText="Custom error message (optional)"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setValidationDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddValidationRule} variant="contained">Add Rule</Button>
        </DialogActions>
      </Dialog>

      {/* Derived Field Dialog */}
      <Dialog open={derivedDialogOpen} onClose={() => setDerivedDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Configure Derived Field</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Derivation Type</InputLabel>
              <Select
                value={newDerivedConfig.type}
                label="Derivation Type"
                onChange={(e) => setNewDerivedConfig({ ...newDerivedConfig, type: e.target.value as DerivedFieldConfig['type'] })}
              >
                <MenuItem value="calculation">Mathematical Calculation</MenuItem>
                <MenuItem value="concatenation">Text Concatenation</MenuItem>
                <MenuItem value="conditional">Conditional Logic</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl fullWidth>
              <InputLabel>Parent Fields</InputLabel>
              <Select
                multiple
                value={newDerivedConfig.parentFields || []}
                label="Parent Fields"
                onChange={(e) => setNewDerivedConfig({ ...newDerivedConfig, parentFields: e.target.value as string[] })}
              >
                {availableParentFields.map((parentField) => (
                  <MenuItem key={parentField.id} value={parentField.id}>
                    {parentField.label} ({parentField.type})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label="Formula"
              value={newDerivedConfig.formula}
              onChange={(e) => setNewDerivedConfig({ ...newDerivedConfig, formula: e.target.value })}
              helperText={
                newDerivedConfig.type === 'calculation' 
                  ? 'e.g., field1 + field2 * 0.1'
                  : newDerivedConfig.type === 'concatenation'
                  ? 'Fields will be joined with spaces'
                  : 'Use "age" for age calculation from date of birth'
              }
              multiline
              rows={3}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDerivedDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSetDerivedField} variant="contained">Set Derived</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default FieldEditor;