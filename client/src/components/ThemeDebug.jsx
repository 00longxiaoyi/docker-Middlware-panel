import { useEffect } from 'react';
import { useTheme } from '../hooks/useTheme';

export default function ThemeDebug() {
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    console.log('Current theme:', theme);
    console.log('HTML classList:', document.documentElement.classList.toString());
    console.log('localStorage theme:', localStorage.getItem('theme'));
  }, [theme]);

  const handleClick = () => {
    console.log('Before toggle - theme:', theme);
    toggleTheme();
    console.log('After toggle - theme:', theme);
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 p-4 rounded-lg shadow-lg z-50">
      <h3 className="font-bold text-gray-900 dark:text-white mb-2">主题调试</h3>
      <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
        当前主题: <span className="font-mono font-bold">{theme}</span>
      </p>
      <button
        onClick={handleClick}
        className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm"
      >
        切换主题 (Debug)
      </button>
    </div>
  );
}
