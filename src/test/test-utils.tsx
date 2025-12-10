import React, { PropsWithChildren, JSX } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { configureStore } from '@reduxjs/toolkit';
import quanLyPhimReducer from '@/store/quanLyPhim.slice';
import quanLyRapReducer from '@/store/quanLyRap.slice';
import quanLyNguoiDungReducer from '@/store/quanLyNguoiDung.slice';
import quanLyDatVeReducer from '@/store/quanLyDatVe.slice';
import muiTheme from '@/theme/muiTheme';

// Create a test store
export function createTestStore(preloadedState = {}) {
  return configureStore({
    reducer: {
      quanLyPhim: quanLyPhimReducer,
      quanLyRap: quanLyRapReducer,
      quanLyNguoiDung: quanLyNguoiDungReducer,
      quanLyDatVe: quanLyDatVeReducer,
    },
    preloadedState,
  });
}

export type RootState = ReturnType<ReturnType<typeof createTestStore>['getState']>;
export type AppStore = ReturnType<typeof createTestStore>;

interface ExtendedRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  preloadedState?: Partial<RootState>;
  store?: AppStore;
}

// Custom render function that includes providers
export function renderWithProviders(
  ui: React.ReactElement,
  {
    preloadedState = {},
    store = createTestStore(preloadedState),
    ...renderOptions
  }: ExtendedRenderOptions = {}
) {
  function Wrapper({ children }: PropsWithChildren<{}>): JSX.Element {
    return (
      <Provider store={store}>
        <BrowserRouter>
          <ThemeProvider theme={muiTheme}>
            <CssBaseline />
            {children}
          </ThemeProvider>
        </BrowserRouter>
      </Provider>
    );
  }

  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
}

// Re-export everything from testing-library
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
// Re-export act from React for test utilities
export { act } from 'react';