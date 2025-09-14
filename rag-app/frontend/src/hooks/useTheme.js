import { useContext } from 'react';
import { ThemeProviderContext } from '../contexts/ThemeContext.jsx';

/**
 * A custom hook to easily access the theme context.
 * This avoids having to import and use `useContext` in every component.
 */
export const useTheme = () => {
  const context = useContext(ThemeProviderContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
