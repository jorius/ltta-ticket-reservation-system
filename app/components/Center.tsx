// packages
import type { CSSProperties, ReactNode } from 'react';
import { Box } from '@mui/material';

const Center = ({ children, flexDirection = 'column' }: { children: ReactNode; flexDirection?: CSSProperties['flexDirection'] }) => (
  <Box
    sx={{
      alignItems: 'center',
      display: 'flex',
      flexDirection,
      justifyContent: 'center',
      minHeight: '85vh',
    }}
  >
    {children}
  </Box>
);

export default Center;
