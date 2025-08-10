import React from 'react';
import {
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  Select,
  MenuItem,
  InputLabel,
  Box,
  Chip,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Star } from '@mui/icons-material';
import dayjs, { Dayjs } from 'dayjs';
import type { FormField, FieldValue } from '../../types/form';

interface DynamicFieldProps {
  field: FormField;
  value: FieldValue;
  error?: string;
  touched: boolean;
  onChange: (value: FieldValue) => void;
  onBlur: () => void;
}

const DynamicField: React.FC<DynamicFieldProps> = ({
  field,
  value,
  error,
  touched,
  onChange,
  onBlur,
}) => {
  const showError = touched && !!error;

  const renderField = () => {
    switch (field.type) {
      case 'text':
        return (
          <TextField
            label={field.label}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            error={showError}
            helperText={showError ? error : ''}
            required={field.required}
            fullWidth
            disabled={field.isDerived}
            variant="outlined"
          />
        );

      case 'number':
        return (
          <TextField
            label={field.label}
            type="number"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
            onBlur={onBlur}
            error={showError}
            helperText={showError ? error : ''}
            required={field.required}
            fullWidth
            disabled={field.isDerived}
            variant="outlined"
          />
        );

      case 'textarea':
        return (
          <TextField
            label={field.label}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            error={showError}
            helperText={showError ? error : ''}
            required={field.required}
            fullWidth
            multiline
            rows={4}
            disabled={field.isDerived}
            variant="outlined"
          />
        );

      case 'select':
        return (
          <FormControl fullWidth error={showError} disabled={field.isDerived}>
            <InputLabel required={field.required}>{field.label}</InputLabel>
            <Select
              value={value ?? ''}
              onChange={(e) => onChange(e.target.value)}
              onBlur={onBlur}
              label={field.label}
            >
              {(field.options || []).map((option, index) => (
  <MenuItem key={index} value={typeof option === 'string' ? option : option.value}>
    {typeof option === 'string' ? option : option.label}
  </MenuItem>
              ))}
            </Select>
            {showError && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.75 }}>
                {error}
              </Typography>
            )}
          </FormControl>
        );

      case 'radio':
        return (
          <FormControl component="fieldset" error={showError} disabled={field.isDerived}>
            <FormLabel component="legend" required={field.required}>
              {field.label}
            </FormLabel>
            <RadioGroup
              value={value ?? ''}
              onChange={(e) => onChange(e.target.value)}
              onBlur={onBlur}
            >
              {(field.options || []).map((option, index) => (
  <FormControlLabel
    key={index}
    value={typeof option === 'string' ? option : option.value}
    control={<Radio />}
    label={typeof option === 'string' ? option : option.label}
  />
))}
            </RadioGroup>
            {showError && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                {error}
              </Typography>
            )}
          </FormControl>
        );

      case 'checkbox':
        return (
          <FormControl error={showError} disabled={field.isDerived}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={Boolean(value)}
                  onChange={(e) => onChange(e.target.checked)}
                  onBlur={onBlur}
                />
              }
              label={field.label}
              required={field.required}
            />
            {showError && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                {error}
              </Typography>
            )}
          </FormControl>
        );

      case 'date':
        return (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label={field.label}
              value={value ? dayjs(value as string | Date | Dayjs) : null}
              onChange={(date) => onChange(date ?? null)}
              onClose={onBlur}
              disabled={field.isDerived}
              slotProps={{
                textField: {
                  fullWidth: true,
                  required: field.required,
                  error: showError,
                  helperText: showError ? error : '',
                  variant: 'outlined',
                },
              }}
            />
          </LocalizationProvider>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      {field.isDerived && (
        <Box sx={{ mb: 1 }}>
          <Chip
            size="small"
            label="Derived Field"
            color="secondary"
            variant="outlined"
            icon={<Star sx={{ fontSize: '0.875rem' }} />}
          />
        </Box>
      )}
      {renderField()}
    </Box>
  );
};

export default DynamicField;
