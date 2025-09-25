import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// New "Slate & Cyan" Theme
export const themes = {
  light: {
    name: 'light',
    background: {
      primary: 'bg-slate-200',
      secondary: 'bg-white/80 backdrop-blur-sm',
      card: 'bg-white/90 backdrop-blur-sm',
      sidebar: 'bg-white/95 backdrop-blur-md',
      input: 'bg-slate-100/80',
      hover: 'hover:bg-slate-300/40',
      active: 'bg-cyan-100/60'
    },
    text: {
      primary: 'text-slate-900',
      secondary: 'text-slate-600',
      muted: 'text-slate-500',
      accent: 'text-cyan-600',
      inverse: 'text-white',
    },
    border: {
      primary: 'border-slate-300/70',
      focus: 'border-cyan-500',
      hover: 'border-slate-400/50'
    },
    shadow: {
      sm: 'shadow-sm',
      md: 'shadow-md shadow-slate-300/50',
      lg: 'shadow-lg shadow-slate-400/30',
    },
    message: {
      user: 'bg-gradient-to-br from-cyan-500 to-cyan-600 text-white',
      agent: 'bg-slate-200 text-slate-800 border border-slate-300/60',
    }
  },
  dark: {
    name: 'dark',
    background: {
      primary: 'bg-slate-900',
      secondary: 'bg-slate-800/50 backdrop-blur-sm',
      card: 'bg-slate-800/80 backdrop-blur-sm',
      sidebar: 'bg-slate-800/90 backdrop-blur-md',
      input: 'bg-slate-700/50',
      hover: 'hover:bg-slate-700/50',
      active: 'bg-cyan-900/40'
    },
    text: {
      primary: 'text-slate-100',
      secondary: 'text-slate-300',
      muted: 'text-slate-400',
      accent: 'text-cyan-400',
      inverse: 'text-slate-900',
    },
    border: {
      primary: 'border-slate-700/80',
      focus: 'border-cyan-500',
      hover: 'border-slate-600'
    },
    shadow: {
      sm: 'shadow-sm shadow-black/30',
      md: 'shadow-md shadow-black/40',
      lg: 'shadow-lg shadow-black/50',
    },
    message: {
      user: 'bg-gradient-to-br from-cyan-600 to-cyan-700 text-white',
      agent: 'bg-slate-700 text-slate-200 border border-slate-600/60',
    }
  }
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('weather-chat-theme');
    if (savedTheme) return savedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const toggleTheme = () => {
    setTheme((prevTheme) => {
      const newTheme = prevTheme === "light" ? "dark" : "light";
      localStorage.setItem('weather-chat-theme', newTheme);
      return newTheme;
    });
  };

  const currentTheme = themes[theme];

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, currentTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};