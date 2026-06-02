import React from 'react';
import { Outlet } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { APP_NAME, SLOGAN } from '../utils/constants';

const AuthLayout: React.FC = () => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0D47A1 0%, #1565C0 50%, #1E88E5 100%)',
        p: 2,
      }}
    >
      {/* Logo / App Name */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: 2,
            bgcolor: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#1565C0' }}>
            SG
          </Typography>
        </Box>
        <Typography variant="h5" sx={{ color: 'white', fontWeight: 700 }}>
          {APP_NAME}
        </Typography>
      </Box>

      {/* Form Content (rendered by Outlet) */}
      <Box sx={{ width: '100%', maxWidth: 440 }}>
        <Outlet />
      </Box>

      {/* Slogan */}
      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', fontStyle: 'italic' }}>
          {SLOGAN}
        </Typography>
      </Box>
    </Box>
  );
};

export default AuthLayout;
