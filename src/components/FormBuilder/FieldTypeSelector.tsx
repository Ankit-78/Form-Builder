/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import Grid from '@mui/material/GridLegacy';
import {
  Card,
  CardContent,
  Typography,
  Box,
  useTheme,
  alpha,
} from '@mui/material';
import {
  TextFields as TextIcon,
  Numbers as NumberIcon,
  Notes as TextareaIcon,
  ArrowDropDown as SelectIcon,
  RadioButtonChecked as RadioIcon,
  CheckBox as CheckboxIcon,
  DateRange as DateIcon,
} from '@mui/icons-material';
import type { FormField } from '../../types/form';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { addField } from '../../store/slices/formBuilderSlice';

const fieldTypes: Array<{
  type: FormField['type'];
  label: string;
  description: string;
  icon: React.ReactElement;
  color: string;
}> = [
  {
    type: 'text',
    label: 'Text Input',
    description: 'Single line text field',
    icon: <TextIcon />,
    color: '#2196f3',
  },
  {
    type: 'number',
    label: 'Number',
    description: 'Numeric input field',
    icon: <NumberIcon />,
    color: '#4caf50',
  },
  {
    type: 'textarea',
    label: 'Textarea',
    description: 'Multi-line text field',
    icon: <TextareaIcon />,
    color: '#ff9800',
  },
  {
    type: 'select',
    label: 'Select Dropdown',
    description: 'Dropdown selection',
    icon: <SelectIcon />,
    color: '#9c27b0',
  },
  {
    type: 'radio',
    label: 'Radio Buttons',
    description: 'Single choice selection',
    icon: <RadioIcon />,
    color: '#e91e63',
  },
  {
    type: 'checkbox',
    label: 'Checkbox',
    description: 'Boolean true/false field',
    icon: <CheckboxIcon />,
    color: '#607d8b',
  },
  {
    type: 'date',
    label: 'Date Picker',
    description: 'Date selection field',
    icon: <DateIcon />,
    color: '#795548',
  },
];

const FieldTypeSelector: React.FC = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const handleFieldTypeSelect = (fieldType: FormField['type']) => {
    dispatch(addField(fieldType));
  };

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        Add New Field
      </Typography>
      
      <Grid container spacing={2}>
        {fieldTypes.map((fieldType) => (
          <Grid item xs={12} sm={6} md={4} key={fieldType.type}>
            <Card
              sx={{
                cursor: 'pointer',
                transition: 'all 0.2s ease-in-out',
                border: `1px solid ${alpha(fieldType.color, 0.2)}`,
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 8px 24px ${alpha(fieldType.color, 0.2)}`,
                  borderColor: fieldType.color,
                },
              }}
              onClick={() => handleFieldTypeSelect(fieldType.type)}
            >
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 2,
                      backgroundColor: alpha(fieldType.color, 0.1),
                      color: fieldType.color,
                      mr: 2,
                    }}
                  >
                    {fieldType.icon}
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {fieldType.label}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {fieldType.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default FieldTypeSelector;