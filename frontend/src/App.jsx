import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import AppRoutes from './routes/AppRoutes';
import GlobalFX from './components/fx/GlobalFX';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <GlobalFX />
        <AppRoutes />
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
