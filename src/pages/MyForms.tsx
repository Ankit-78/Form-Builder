import React, { useEffect, useState } from 'react';
import Grid from '@mui/material/GridLegacy';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  useTheme,
  alpha,
  Menu,
  MenuItem,
  Alert,
  Skeleton,
} from '@mui/material';
import {
  Preview as PreviewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  Add as AddIcon,
  FileCopy as CopyIcon,
  Functions as FunctionsIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { loadSavedForms, deleteSavedForm, duplicateForm } from '../store/slices/savedFormsSlice';
import { setPreviewForm } from '../store/slices/previewSlice';
import { loadForm } from '../store/slices/formBuilderSlice';
import type { FormSchema } from '../types/form';

const MyForms: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { forms, loading } = useAppSelector(state => state.savedForms);
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [formToDelete, setFormToDelete] = useState<FormSchema | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedForm, setSelectedForm] = useState<FormSchema | null>(null);

  useEffect(() => {
    dispatch(loadSavedForms());
  }, [dispatch]);

  const handlePreview = (form: FormSchema) => {
    dispatch(setPreviewForm(form));
    navigate('/preview');
  };

  const handleEdit = (form: FormSchema) => {
    dispatch(loadForm(form));
    navigate('/create');
  };

  const handleDelete = (form: FormSchema) => {
    setFormToDelete(form);
    setDeleteDialogOpen(true);
    handleCloseMenu();
  };

  const handleDeleteConfirm = () => {
    if (formToDelete) {
      dispatch(deleteSavedForm(formToDelete.id));
    }
    setDeleteDialogOpen(false);
    setFormToDelete(null);
  };

  const handleDuplicate = (form: FormSchema) => {
    dispatch(duplicateForm(form.id));
    handleCloseMenu();
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, form: FormSchema) => {
    setAnchorEl(event.currentTarget);
    setSelectedForm(form);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setSelectedForm(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <Box>
        <Typography variant="h4" component="h1" sx={{ mb: 4, fontWeight: 700 }}>
          My Forms
        </Typography>
        <Grid container spacing={3}>
          {[1, 2, 3].map((i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width="60%" height={32} />
                  <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width="80%" height={20} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
            My Forms
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage and preview your saved forms
          </Typography>
        </Box>
        
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/create')}
          sx={{
            borderRadius: 3,
            px: 3,
            py: 1,
            background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          }}
        >
          Create New Form
        </Button>
      </Box>

      {/* Forms Grid */}
      {forms.length === 0 ? (
        <Alert 
          severity="info" 
          sx={{ 
            borderRadius: 2,
            '& .MuiAlert-message': {
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              py: 2,
            }
          }}
        >
          <Typography variant="h6" sx={{ mb: 1 }}>
            No forms saved yet
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Create your first form to get started with the form builder.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/create')}
            size="small"
          >
            Create Your First Form
          </Button>
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {forms.map((form) => {
            const derivedFieldsCount = form.fields.filter(f => f.isDerived).length;
            const requiredFieldsCount = form.fields.filter(f => f.required).length;
            
            return (
              <Grid item xs={12} sm={6} md={4} key={form.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s ease-in-out',
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: `0 12px 32px ${alpha(theme.palette.primary.main, 0.15)}`,
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Typography variant="h6" component="h2" sx={{ fontWeight: 600, flexGrow: 1, mr: 1 }}>
                        {form.name}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuClick(e, form)}
                        sx={{ mt: -1 }}
                      >
                        <MoreVertIcon />
                      </IconButton>
                    </Box>
                    
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                      <Chip 
                        label={`${form.fields.length} field${form.fields.length !== 1 ? 's' : ''}`} 
                        size="small" 
                        color="primary"
                        variant="outlined"
                      />
                      {requiredFieldsCount > 0 && (
                        <Chip 
                          label={`${requiredFieldsCount} required`} 
                          size="small" 
                          color="error"
                          variant="outlined"
                        />
                      )}
                      {derivedFieldsCount > 0 && (
                        <Chip 
                          icon={<FunctionsIcon sx={{ fontSize: 14 }} />}
                          label={`${derivedFieldsCount} derived`} 
                          size="small" 
                          color="secondary"
                          variant="outlined"
                        />
                      )}
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary', mb: 1 }}>
                      <ScheduleIcon sx={{ fontSize: 16, mr: 1 }} />
                      <Typography variant="caption">
                        Created: {formatDate(form.createdAt)}
                      </Typography>
                    </Box>
                    
                    {form.updatedAt !== form.createdAt && (
                      <Typography variant="caption" color="text.secondary">
                        Updated: {formatDate(form.updatedAt)}
                      </Typography>
                    )}
                  </CardContent>
                  
                  <CardActions sx={{ p: 2, pt: 0 }}>
                    <Button
                      size="small"
                      startIcon={<PreviewIcon />}
                      onClick={() => handlePreview(form)}
                      sx={{ mr: 1 }}
                    >
                      Preview
                    </Button>
                    <Button
                      size="small"
                      startIcon={<EditIcon />}
                      onClick={() => handleEdit(form)}
                      color="secondary"
                    >
                      Edit
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={() => selectedForm && handlePreview(selectedForm)}>
          <PreviewIcon sx={{ mr: 1 }} />
          Preview
        </MenuItem>
        <MenuItem onClick={() => selectedForm && handleEdit(selectedForm)}>
          <EditIcon sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={() => selectedForm && handleDuplicate(selectedForm)}>
          <CopyIcon sx={{ mr: 1 }} />
          Duplicate
        </MenuItem>
        <MenuItem 
          onClick={() => selectedForm && handleDelete(selectedForm)}
          sx={{ color: 'error.main' }}
        >
          <DeleteIcon sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Form</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{formToDelete?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyForms;