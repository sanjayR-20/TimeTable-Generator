import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import {
  Box,
  Container,
  CssBaseline,
  Paper,
  ThemeProvider,
} from '@mui/material';
import { theme } from '../../theme';
import { useAuth } from '../../contexts/AuthContext';

const AuthLayout: React.FC = () => {
  const { isAuthenticated } = useAuth();

  // Redirect to dashboard if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundImage: 'linear-gradient(120deg, #e0f7fa 0%, #80deea 100%)',
        }}
      >
        <CssBaseline />
        <Container maxWidth="sm">
          <Paper
            elevation={6}
            sx={{
              padding: 4,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <Outlet />
          </Paper>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default AuthLayout;