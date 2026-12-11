// packages
import type { ReactElement } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';

// store
import { setupStore, type RootState } from '../store';

// theme
import { theme } from '../core/theme';

// renders a component with a fresh store, the theme and a router;
// pass `path` (e.g. '/events/:id') with `route` (e.g. '/events/abc') so useParams works
export const renderWithProviders = (ui: ReactElement,{
  path = '/',
  preloadedState,
  route = '/',
}: {
  path?: string;
  preloadedState?: Partial<RootState>;
  route?: string;
} = {}) => {
  const store = setupStore(preloadedState);

  return {
    store,
    ...render(<Provider store={store}>
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            <Route path={path} element={ui} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    </Provider>),
  };
};
