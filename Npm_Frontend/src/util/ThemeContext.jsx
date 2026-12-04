// src/util/ThemeContext.jsx
import React, { createContext, useContext } from 'react'
import { ThemeProvider, CssBaseline } from '@mui/material'
import theme from './theme' // 👈 Import the default exported theme

const ThemeModeContext = createContext()

// Hook for consistency (optional, you can remove this too)
export const useThemeMode = () => {
    const context = useContext(ThemeModeContext)
    if (!context) {
      throw new Error('useThemeMode must be used within a ThemeModeProvider')
    }
    return context
  }

export const ThemeModeProvider = ({ children }) => {
  return (
    <ThemeModeContext.Provider value={{}}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  )
}
