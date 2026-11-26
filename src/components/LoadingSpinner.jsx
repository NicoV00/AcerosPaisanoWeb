import React from 'react';
import { Box, CircularProgress } from '@mui/material';

export const LoadingSpinner = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: 'var(--ap-black)'
      }}
    >
      <CircularProgress sx={{ color: 'var(--ap-red)' }} />
    </Box>
  );
};