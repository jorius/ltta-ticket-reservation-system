import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import type { AppStore } from '../store';

export const storeWrapper = (store: AppStore) => ({ children }: { children: ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);
