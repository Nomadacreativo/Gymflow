import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext';
import { RoleProvider } from './context/RoleContext';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

const AuthCallback = lazy(() => import('./pages/AuthCallback'));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <RoleProvider>
          <BrowserRouter>
            <Routes>
              <Route
                path="/auth/callback"
                element={
                  <Suspense fallback={<div className="min-h-screen bg-[#0D0221]" />}>
                    <AuthCallback />
                  </Suspense>
                }
              />
              <Route path="/*" element={<App />} />
            </Routes>
          </BrowserRouter>
        </RoleProvider>
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
