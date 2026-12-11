// packages
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  components: {
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 0,
        },
      },
    },
  },
  palette: {
    divider: '#E4E4E7',
    mode: 'light',
    background: {
      default: '#F4F4F5',
      paper: '#FFFFFF',
    },
    error: {
      light: '#FEE4E2',
      main: '#B42318',
    },
    info: {
      light: '#D1E9FF',
      main: '#175CD3',
    },
    primary: {
      contrastText: '#FFFFFF',
      light: '#CCFBF1',
      main: '#0F766E',
    },
    secondary: {
      contrastText: '#FFFFFF',
      main: '#18181B',
    },
    success: {
      light: '#DCFAE6',
      main: '#067647',
    },
    text: {
      primary: '#18181B',
      secondary: '#52525B',
    },
    warning: {
      light: '#FEF0C7',
      main: '#B54708',
    },
  },
  shape: {
    borderRadius: 0,
  },
});
