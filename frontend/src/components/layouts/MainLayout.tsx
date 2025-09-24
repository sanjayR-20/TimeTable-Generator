import React, { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import {
  Box,
  Container,
  CssBaseline,
  CircularProgress,
  ThemeProvider,
} from '@mui/material';
import { theme } from '../../theme';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../navigation/Navbar';
import Sidebar from '../navigation/Sidebar';

const MainLayout: React.FC = () => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
          }}
        >
          <CircularProgress />
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <Navbar />
        <Sidebar />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            minHeight: '100vh',
            backgroundColor: (theme) => theme.palette.background.default,
          }}
        >
          {/* Toolbar offset */}
          <Box sx={{ height: { xs: 56, sm: 64 }, mb: 2 }} />
          <Container maxWidth="xl">
            <Outlet />
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default MainLayout;