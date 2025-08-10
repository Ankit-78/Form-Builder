import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Container,
  Toolbar,
  Typography,
  Button,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Add as AddIcon,
  Preview as PreviewIcon,
  List as ListIcon,
  Build as BuildIcon,
} from '@mui/icons-material';

const AppLayout: React.FC = () => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const navigationItems = [
    { path: '/create', label: 'Create Form', icon: <AddIcon /> },
    { path: '/preview', label: 'Preview', icon: <PreviewIcon /> },
    { path: '/myforms', label: 'My Forms', icon: <ListIcon /> },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar 
        position="sticky" 
        elevation={0}
        sx={{
          backgroundColor: alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(10px)',
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ px: 0 }}>
            <Box 
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                cursor: 'pointer',
                mr: 4,
              }}
              onClick={() => navigate('/')}
            >
              <BuildIcon 
                sx={{ 
                  mr: 1, 
                  color: theme.palette.primary.main,
                  fontSize: 28,
                }} 
              />
              <Typography 
                variant="h5" 
                component="div" 
                sx={{ 
                  fontWeight: 700,
                  background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                FormBuilder Pro
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
              {navigationItems.map((item) => (
                <Button
                  key={item.path}
                  startIcon={item.icon}
                  variant={location.pathname === item.path ? 'contained' : 'text'}
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: 2,
                    px: 2,
                    color: location.pathname === item.path 
                      ? theme.palette.primary.contrastText 
                      : theme.palette.text.primary,
                    '&:hover': {
                      backgroundColor: location.pathname === item.path 
                        ? theme.palette.primary.dark
                        : alpha(theme.palette.primary.main, 0.08),
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          py: 3,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.02)} 0%, ${alpha(theme.palette.secondary.main, 0.02)} 100%)`,
        }}
      >
        <Container maxWidth="xl">
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
};

export default AppLayout;