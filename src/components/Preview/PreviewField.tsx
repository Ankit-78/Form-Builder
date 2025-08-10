/* eslint-disable @typescript-eslint/no-explicit-any */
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
  FormHelperText,
  Box,
  useTheme,
  alpha,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import type { FormField } from '../../types/form';

interface PreviewFieldProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
  errors: string[];
  disabled?: boolean;
}

const PreviewField: React.FC<PreviewFieldProps> = ({
  field,
  value,
  onChange,
  errors,
  disabled = false,
}) => {
  const theme = useTheme();
  const hasError = errors.length > 0;

  const renderField = () => {
    switch (field.type) {
      case 'text':
        return (
          <TextField
            fullWidth
            label={field.label}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            required={field.required}
            error={hasError}
            helperText={hasError ? errors[0] : ''}
            disabled={disabled || field.isDerived}
            sx={{
              '& .MuiInputBase-input': {
                backgroundColor: field.isDerived ? alpha(theme.palette.action.disabled, 0.12) : 'transparent',
              },
            }}
          />
        );

      case 'number':
        return (
          <TextField
            fullWidth
            label={field.label}
            type="number"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            required={field.required}
            error={hasError}
            helperText={hasError ? errors[0] : ''}
            disabled={disabled || field.isDerived}
            sx={{
              '& .MuiInputBase-input': {
                backgroundColor: field.isDerived ? alpha(theme.palette.action.disabled, 0.12) : 'transparent',
              },
            }}
          />
        );

      case 'textarea':
        return (
          <TextField
            fullWidth
            label={field.label}
            multiline
            rows={4}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            required={field.required}
            error={hasError}
            helperText={hasError ? errors[0] : ''}
            disabled={disabled || field.isDerived}
            sx={{
              '& .MuiInputBase-input': {
                backgroundColor: field.isDerived ? alpha(theme.palette.action.disabled, 0.12) : 'transparent',
              },
            }}
          />
        );

      case 'select':
        return (
          <FormControl fullWidth error={hasError} disabled={disabled || field.isDerived}>
            <InputLabel required={field.required}>{field.label}</InputLabel>
            <Select
              value={value || ''}
              label={field.label}
              onChange={(e) => onChange(e.target.value)}
              sx={{
                backgroundColor: field.isDerived ? alpha(theme.palette.action.disabled, 0.12) : 'transparent',
              }}
            >
              {field.options?.map((option) => (
                <MenuItem key={option.id} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
            {hasError && <FormHelperText>{errors[0]}</FormHelperText>}
          </FormControl>
        );

      case 'radio':
        return (
          <FormControl component="fieldset" error={hasError} disabled={disabled || field.isDerived}>
            <FormLabel component="legend" required={field.required}>
              {field.label}
            </FormLabel>
            <RadioGroup
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              sx={{
                '& .MuiRadio-root': {
                  opacity: field.isDerived ? 0.5 : 1,
                },
              }}
            >
              {field.options?.map((option) => (
                <FormControlLabel
                  key={option.id}
                  value={option.value}
                  control={<Radio />}
                  label={option.label}
                />
              ))}
            </RadioGroup>
            {hasError && <FormHelperText>{errors[0]}</FormHelperText>}
          </FormControl>
        );

      case 'checkbox':
        return (
          <FormControl error={hasError} disabled={disabled || field.isDerived}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={Boolean(value)}
                  onChange={(e) => onChange(e.target.checked)}
                  sx={{
                    opacity: field.isDerived ? 0.5 : 1,
                  }}
                />
              }
              label={field.label}
              required={field.required}
            />
            {hasError && <FormHelperText>{errors[0]}</FormHelperText>}
          </FormControl>
        );

      case 'date':
        return (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label={field.label}
              value={value ? dayjs(value) : null}
              onChange={(newValue) => onChange(newValue?.toISOString())}
              disabled={disabled || field.isDerived}
              slotProps={{
                textField: {
                  fullWidth: true,
                  required: field.required,
                  error: hasError,
                  helperText: hasError ? errors[0] : '',
                  sx: {
                    '& .MuiInputBase-input': {
                      backgroundColor: field.isDerived ? alpha(theme.palette.action.disabled, 0.12) : 'transparent',
                    },
                  },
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
    <Box sx={{ mb: 3 }}>
      {field.isDerived && (
        <Box
          sx={{
            position: 'relative',
            '&::after': {
              content: '"Derived"',
              position: 'absolute',
              top: -8,
              right: 8,
              backgroundColor: theme.palette.secondary.main,
              color: 'white',
              px: 1,
              py: 0.5,
              borderRadius: 1,
              fontSize: 10,
              fontWeight: 600,
              zIndex: 1,
            },
          }}
        >
          {renderField()}
        </Box>
      )}
      {!field.isDerived && renderField()}
    </Box>
  );
};

export default PreviewField;