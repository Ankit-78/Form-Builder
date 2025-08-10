/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import Grid from '@mui/material/GridLegacy'
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Snackbar,
  useTheme,
  alpha,
  Fab,
} from '@mui/material';
import {
  Save as SaveIcon,
  Preview as PreviewIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch} from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import {
  initializeForm,
  updateFormName,
  clearForm,
} from '../store/slices/formBuilderSlice';
import { saveForm } from '../store/slices/savedFormsSlice';
import { setPreviewForm } from '../store/slices/previewSlice';
import FieldTypeSelector from '../components/FormBuilder/FieldTypeSelector';
import FieldList from '../components/FormBuilder/FieldList';
import FieldEditor from '../components/FormBuilder/FieldEditor';

const FormBuilder: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { currentForm, selectedFieldId } = useAppSelector((state: { formBuilder: any; }) => state.formBuilder);
  
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    if (!currentForm) {
      dispatch(initializeForm());
    }
  }, [currentForm, dispatch]);

  const selectedField = currentForm?.fields.find((f: { id: any; }) => f.id === selectedFieldId);

  const handleSave = () => {
    if (!currentForm) return;
    
    if (currentForm.fields.length === 0) {
      setSnackbar({
        open: true,
        message: 'Cannot save empty form. Please add at least one field.',
        severity: 'error',
      });
      return;
    }
    
    setFormName(currentForm.name);
    setSaveDialogOpen(true);
  };

  const handleSaveConfirm = () => {
    if (!currentForm || !formName.trim()) return;
    
    dispatch(updateFormName(formName));
    dispatch(saveForm({
      name: formName,
      fields: currentForm.fields,
    }));
    
    setSaveDialogOpen(false);
    setSnackbar({
      open: true,
      message: `Form "${formName}" saved successfully!`,
      severity: 'success',
    });
    
    // Reset form after save
    setTimeout(() => {
      dispatch(clearForm());
      dispatch(initializeForm());
    }, 1000);
  };

  const handlePreview = () => {
    if (!currentForm || currentForm.fields.length === 0) {
      setSnackbar({
        open: true,
        message: 'Cannot preview empty form. Please add at least one field.',
        severity: 'error',
      });
      return;
    }
    
    // Create a temporary form schema for preview
    const tempForm = {
      id: 'preview',
      name: currentForm.name || 'Untitled Form',
      fields: currentForm.fields,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    dispatch(setPreviewForm(tempForm));
    navigate('/preview');
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ mb: 2, fontWeight: 700 }}>
          Form Builder
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Create dynamic forms with customizable fields and validation rules.
        </Typography>
      </Box>

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Left Panel - Field Types and List */}
        <Grid item xs={12} lg={6}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FieldTypeSelector />
            
            {currentForm && (
              <FieldList 
                fields={currentForm.fields} 
                selectedFieldId={selectedFieldId} 
              />
            )}
          </Box>
        </Grid>
        
        {/* Right Panel - Field Editor */}
        <Grid item xs={12} lg={6}>
          <Box sx={{ position: 'sticky', top: 100 }}>
            {selectedField ? (
              <FieldEditor field={selectedField} />
            ) : (
              <Box
                sx={{
                  p: 4,
                  textAlign: 'center',
                  border: `2px dashed ${alpha(theme.palette.primary.main, 0.2)}`,
                  borderRadius: 2,
                  backgroundColor: alpha(theme.palette.primary.main, 0.02),
                }}
              >
                <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                  No Field Selected
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Add a field or select an existing field to configure its properties.
                </Typography>
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>

      {/* Floating Action Buttons */}
      {currentForm && currentForm.fields.length > 0 && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Fab
            color="primary"
            onClick={handlePreview}
            sx={{
              '&:hover': {
                transform: 'scale(1.1)',
              },
            }}
          >
            <PreviewIcon />
          </Fab>
          <Fab
            color="secondary"
            onClick={handleSave}
            sx={{
              '&:hover': {
                transform: 'scale(1.1)',
              },
            }}
          >
            <SaveIcon />
          </Fab>
        </Box>
      )}

      {/* Save Dialog */}
      <Dialog open={saveDialogOpen} onClose={() => setSaveDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Save Form</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Form Name"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            helperText="Enter a descriptive name for your form"
            autoFocus
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSaveDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleSaveConfirm} 
            variant="contained"
            disabled={!formName.trim()}
          >
            Save Form
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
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

export default FormBuilder;