import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element');
}

// Add error boundary for better error handling
window.addEventListener('error', (event) => {
  console.error('Global error caught:', event.error);
});

// Log environment information
console.log('Environment:', {
  NODE_ENV: import.meta.env.MODE,
  SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL ? 'Set' : 'Not set',
  SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Set' : 'Not set'
});

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
