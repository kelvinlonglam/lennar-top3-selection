import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import { DesktopGuard } from './components/DesktopGuard';
import { AppRoutes } from './routing';

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <DesktopGuard>
          <AppRoutes />
        </DesktopGuard>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;