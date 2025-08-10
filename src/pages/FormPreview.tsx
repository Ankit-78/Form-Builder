/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Alert,
  Snackbar,
  useTheme,
  alpha,
  Chip,
  Divider,
} from '@mui/material';
import {
  Send as SendIcon,
  ArrowBack as ArrowBackIcon,
  Functions as FunctionsIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch} from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import {
  updateFormData,
  validateField,
  validateAllFields,
  setSubmitting,
} from '../store/slices/previewSlice';
import PreviewField from '../components/Preview/PreviewField';

const FormPreview: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { currentForm, formData, errors, isSubmitting } = useAppSelector(state => state.preview);
  
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    if (!currentForm) {
      setSnackbar({
        open: true,
        message: 'No form to preview. Please create a form first.',
        severity: 'error',
      });
      setTimeout(() => {
        navigate('/create');
      }, 2000);
    }
  }, [currentForm, navigate]);

  if (!currentForm) {
    return (
      <Box sx={{ textAlign: 'center', mt: 8 }}>
        <Typography variant="h6" color="text.secondary">
          Loading form preview...
        </Typography>
      </Box>
    );
  }

  const handleFieldChange = (fieldId: string, value: any) => {
    dispatch(updateFormData({ fieldId, value }));
    
    // Validate field after a short delay
    setTimeout(() => {
      dispatch(validateField(fieldId));
    }, 300);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    dispatch(setSubmitting(true));
    dispatch(validateAllFields());
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const hasErrors = Object.keys(errors).length > 0;
    
    if (hasErrors) {
      setSnackbar({
        open: true,
        message: 'Please fix the validation errors before submitting.',
        severity: 'error',
      });
    } else {
      setSnackbar({
        open: true,
        message: 'Form submitted successfully! (Demo mode - no data saved)',
        severity: 'success',
      });
      
      // Log form data for demo purposes
      console.log('Form Data:', formData);
    }
    
    dispatch(setSubmitting(false));
  };

  const derivedFields = currentForm.fields.filter(f => f.isDerived);
  const regularFields = currentForm.fields.filter(f => !f.isDerived);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/create')}
          variant="outlined"
        >
          Back to Builder
        </Button>
        
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
            Form Preview
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {currentForm.name || 'Untitled Form'}
          </Typography>
        </Box>
        
        {derivedFields.length > 0 && (
          <Chip
            icon={<FunctionsIcon />}
            label={`${derivedFields.length} Derived Field${derivedFields.length !== 1 ? 's' : ''}`}
            color="secondary"
            variant="outlined"
          />
        )}
      </Box>

      {/* Form */}
      <Paper 
        component="form" 
        onSubmit={handleSubmit}
        sx={{ 
          p: 4, 
          maxWidth: 800, 
          mx: 'auto',
          backgroundColor: alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(10px)',
        }}
      >
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
          {currentForm.name || 'Untitled Form'}
        </Typography>
        
        {currentForm.fields.length === 0 ? (
          <Alert severity="warning">
            This form has no fields to display.
          </Alert>
        ) : (
          <>
            {/* Regular Fields */}
            {regularFields.map((field) => (
              <PreviewField
                key={field.id}
                field={field}
                value={formData[field.id]}
                onChange={(value) => handleFieldChange(field.id, value)}
                errors={errors[field.id] || []}
              />
            ))}
            
            {/* Derived Fields Section */}
            {derivedFields.length > 0 && (
              <>
                <Divider sx={{ my: 4 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Computed Fields
                  </Typography>
                </Divider>
                
                {derivedFields.map((field) => (
                  <PreviewField
                    key={field.id}
                    field={field}
                    value={formData[field.id]}
                    onChange={(value) => handleFieldChange(field.id, value)}
                    errors={errors[field.id] || []}
                  />
                ))}
              </>
            )}
            
            {/* Submit Button */}
            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={<SendIcon />}
                disabled={isSubmitting}
                sx={{
                  minWidth: 200,
                  py: 1.5,
                  background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  '&:hover': {
                    background: `linear-gradient(45deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                  },
                }}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Form'}
              </Button>
            </Box>
          </>
        )}
        
        {/* Form Stats */}
        <Box sx={{ mt: 4, pt: 3, borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center' }}>
            Form contains {currentForm.fields.length} field{currentForm.fields.length !== 1 ? 's' : ''} 
            {derivedFields.length > 0 && ` (${derivedFields.length} derived)`}
            • Created for demo purposes
          </Typography>
        </Box>
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default FormPreview;