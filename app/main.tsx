// packages
import { BrowserRouter } from 'react-router';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { Provider } from 'react-redux';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// components
import { App } from './App.tsx';

// store
import { store } from './store/index.ts';

// styles
import { theme } from './core/theme.ts';

createRoot(document.getElementById('root')!).render(<StrictMode>
  <Provider store={store}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </Provider>
</StrictMode>);
