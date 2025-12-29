import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('dark');
  const [mounted, setMounted] = useState(false);

  // 仅在客户端初始化主题
  useEffect(() => {
    const saved = localStorage.getItem('theme') || 'dark';
    setTheme(saved);
    document.documentElement.className = saved;
    setMounted(true);
  }, []);

  // 当主题改变时更新
  useEffect(() => {
    if (!mounted) return;

    document.documentElement.className = theme;
    localStorage.setItem('theme', theme);

    console.log('[Theme] Changed to:', theme);
    console.log('[Theme] HTML class:', document.documentElement.className);
  }, [theme, mounted]);

  const toggleTheme = () => {
    console.log('[Theme] Toggle clicked, current:', theme);
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    console.log('[Theme] Switching to:', newTheme);
    setTheme(newTheme);
  };

  // 避免闪烁：在挂载前不渲染
  if (!mounted) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
