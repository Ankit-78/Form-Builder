import React from 'react';
import {
  Box,
  Typography,
  Paper,
  IconButton,
  Chip,
  alpha,
  useTheme,
} from '@mui/material';
import {
  DragIndicator as DragIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Functions as DerivedIcon,
} from '@mui/icons-material';
import type { FormField } from '../../types/form';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { deleteField, selectField, reorderFields } from '../../store/slices/formBuilderSlice';

interface FieldListProps {
  fields: FormField[];
  selectedFieldId: string | null;
}

const FieldList: React.FC<FieldListProps> = ({ fields, selectedFieldId }) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const handleFieldSelect = (fieldId: string) => {
    dispatch(selectField(fieldId === selectedFieldId ? null : fieldId));
  };

  const handleFieldDelete = (fieldId: string) => {
    dispatch(deleteField(fieldId));
  };

  const handleDragStart = (e: React.DragEvent, fieldId: string, index: number) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ fieldId, fromIndex: index }));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      const { fromIndex } = data;
      
      if (fromIndex !== toIndex) {
        dispatch(reorderFields({ fromIndex, toIndex }));
      }
    } catch (error) {
      console.error('Error handling drop:', error);
    }
  };

  if (fields.length === 0) {
    return (
      <Paper 
        sx={{ 
          p: 4, 
          textAlign: 'center',
          backgroundColor: alpha(theme.palette.primary.main, 0.02),
          border: `2px dashed ${alpha(theme.palette.primary.main, 0.2)}`,
        }}
      >
        <Typography variant="body1" color="text.secondary">
          No fields added yet. Select a field type from above to get started.
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        Form Fields ({fields.length})
      </Typography>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {fields.map((field, index) => (
          <Paper
            key={field.id}
            draggable
            onDragStart={(e) => handleDragStart(e, field.id, index)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, index)}
            sx={{
              p: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              cursor: 'pointer',
              border: selectedFieldId === field.id 
                ? `2px solid ${theme.palette.primary.main}`
                : '1px solid transparent',
              backgroundColor: selectedFieldId === field.id 
                ? alpha(theme.palette.primary.main, 0.05)
                : 'background.paper',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, 0.08),
                transform: 'translateX(4px)',
              },
            }}
            onClick={() => handleFieldSelect(field.id)}
          >
            <IconButton size="small" sx={{ cursor: 'grab' }}>
              <DragIcon />
            </IconButton>
            
            <Box sx={{ flexGrow: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  {field.label}
                </Typography>
                {field.isDerived && (
                  <DerivedIcon 
                    sx={{ 
                      fontSize: 16, 
                      color: theme.palette.secondary.main 
                    }} 
                  />
                )}
                {field.required && (
                  <Chip 
                    label="Required" 
                    size="small" 
                    color="error" 
                    sx={{ height: 20, fontSize: 10 }}
                  />
                )}
              </Box>
              <Typography variant="caption" color="text.secondary">
                {field.type.charAt(0).toUpperCase() + field.type.slice(1)}
                {field.validationRules.length > 0 && ` • ${field.validationRules.length} validation${field.validationRules.length !== 1 ? 's' : ''}`}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFieldSelect(field.id);
                }}
                sx={{ 
                  color: selectedFieldId === field.id ? theme.palette.primary.main : 'text.secondary' 
                }}
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFieldDelete(field.id);
                }}
                sx={{ color: 'error.main' }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          </Paper>
        ))}
      </Box>
    </Box>
  );
};

export default FieldList;