// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { ThemeModeProvider } from './util/ThemeContext'  // Import ThemeModeProvider

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeModeProvider> {/* Wrap App with ThemeModeProvider */}
      <App />
    </ThemeModeProvider>
  </React.StrictMode>,
)
