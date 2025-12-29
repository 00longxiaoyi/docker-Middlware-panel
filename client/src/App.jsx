import { useState, useEffect } from 'react';
import { containerService } from './services/api';
import Dashboard from './pages/Dashboard';
import { ToastProvider } from './hooks/useToast';
import { ThemeProvider } from './hooks/useTheme';
import ThemeToggle from './components/ThemeToggle';
import SettingsModal from './components/SettingsModal';
import { Database, Settings } from 'lucide-react';

function App() {
  const [containers, setContainers] = useState([]);
  const [middlewareConfigs, setMiddlewareConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const fetchContainers = async () => {
    try {
      const data = await containerService.getAllContainers();
      setContainers(data);
    } catch (error) {
      console.error('Failed to fetch containers:', error);
    }
  };

  const fetchMiddlewareConfigs = async () => {
    try {
      const data = await containerService.getMiddlewareConfigs();
      setMiddlewareConfigs(data);
    } catch (error) {
      console.error('Failed to fetch middleware configs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContainers();
    fetchMiddlewareConfigs();

    // 定时刷新容器状态
    const interval = setInterval(fetchContainers, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <ThemeProvider>
      <ToastProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors">
          {/* Header */}
          <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 transition-colors">
            <div className="container mx-auto px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Database className="w-8 h-8 text-blue-500" />
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Docker 中间件管理面板</h1>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowSettings(true)}
                    className="p-2 rounded-lg transition-colors bg-gray-200 hover:bg-gray-300 dark:bg-slate-700 dark:hover:bg-slate-600"
                    title="设置"
                    aria-label="打开设置"
                  >
                    <Settings className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                  </button>
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="container mx-auto px-6 py-8">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-gray-600 dark:text-gray-400">加载中...</div>
              </div>
            ) : (
              <Dashboard
                containers={containers}
                middlewareConfigs={middlewareConfigs}
                onRefresh={fetchContainers}
              />
            )}
          </main>

          {/* Settings Modal */}
          <SettingsModal
            isOpen={showSettings}
            onClose={() => setShowSettings(false)}
          />
        </div>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
