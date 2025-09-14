import React, { createContext, useState, useEffect } from 'react';

// Define the shape of the context data
const initialState = {
  theme: 'system',
  setTheme: () => null,
};

// Create the context
const ThemeProviderContext = createContext(initialState);

/**
 * The ThemeProvider component wraps the application and provides theme-related
 * state and functions to all descendant components.
 */
export function ThemeProvider({ children, defaultTheme = 'system', storageKey = 'vite-ui-theme' }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem(storageKey) || defaultTheme
  );

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    // If theme is 'system', apply the user's OS preference
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(theme);
  }, [theme]);

  const value = {
    theme,
    setTheme: (newTheme) => {
      localStorage.setItem(storageKey, newTheme);
      setTheme(newTheme);
    },
  };

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

// Export the context for use in the useTheme hook
export { ThemeProviderContext };
