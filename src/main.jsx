import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.jsx';
import AuthCallback from './pages/AuthCallback';
import { AuthProvider } from './context/AuthContext';
import { RoleProvider } from './context/RoleContext';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <RoleProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/auth/callback" element={<AuthCallback />} />
              <Route path="/*" element={<App />} />
            </Routes>
          </BrowserRouter>
        </RoleProvider>
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
