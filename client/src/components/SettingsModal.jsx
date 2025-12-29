import { useState, useEffect } from 'react';
import { X, Settings, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { containerService } from '../services/api';
import { useToast } from '../hooks/useToast';

export default function SettingsModal({ isOpen, onClose }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('registry'); // 'registry' or 'proxy'
  const [config, setConfig] = useState({
    registryMirror: '',
    httpProxy: '',
    httpsProxy: ''
  });

  useEffect(() => {
    if (isOpen) {
      loadConfig();
    }
  }, [isOpen]);

  const loadConfig = async () => {
    setLoading(true);
    try {
      const data = await containerService.getConfig();
      setConfig(data);
    } catch (error) {
      toast.error('加载配置失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await containerService.updateConfig(config);
      toast.success('配置保存成功');
      onClose();
    } catch (error) {
      toast.error('保存配置失败: ' + error.response?.data?.error || error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setConfig({
      registryMirror: '',
      httpProxy: '',
      httpsProxy: ''
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6 text-blue-500" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">系统设置</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-slate-700 px-6">
          <button
            onClick={() => setActiveTab('registry')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'registry'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            Docker 镜像代理
          </button>
          <button
            onClick={() => setActiveTab('proxy')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'proxy'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            网络代理
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-gray-600 dark:text-gray-400">加载中...</div>
            </div>
          ) : (
            <>
              {/* Docker 镜像代理 Tab */}
              {activeTab === 'registry' && (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      配置 Docker 镜像仓库地址，可以加速镜像拉取速度
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      镜像仓库地址
                    </label>
                    <input
                      type="text"
                      value={config.registryMirror}
                      onChange={(e) => setConfig({ ...config, registryMirror: e.target.value })}
                      placeholder="例如: docker.mirrors.ustc.edu.cn"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg
                               bg-white dark:bg-slate-700 text-gray-900 dark:text-white
                               focus:ring-2 focus:ring-blue-500 focus:border-transparent
                               placeholder-gray-400 dark:placeholder-gray-500"
                    />
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      留空表示使用 Docker Hub 官方地址。不要包含 http:// 或 https:// 前缀
                    </p>
                  </div>

                  {/* 常用镜像源 */}
                  <div className="bg-blue-50 dark:bg-slate-900/50 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                      <div className="flex-1 space-y-2">
                        <p className="text-sm font-medium text-blue-900 dark:text-blue-300">
                          常用镜像源：
                        </p>
                        <div className="space-y-1 text-xs text-blue-800 dark:text-blue-400 font-mono">
                          <div className="flex items-center justify-between group">
                            <span>docker.mirrors.ustc.edu.cn</span>
                            <button
                              onClick={() => setConfig({ ...config, registryMirror: 'docker.mirrors.ustc.edu.cn' })}
                              className="opacity-0 group-hover:opacity-100 px-2 py-1 bg-blue-500 text-white rounded text-xs transition-opacity"
                            >
                              使用
                            </button>
                          </div>
                          <div className="flex items-center justify-between group">
                            <span>hub-mirror.c.163.com</span>
                            <button
                              onClick={() => setConfig({ ...config, registryMirror: 'hub-mirror.c.163.com' })}
                              className="opacity-0 group-hover:opacity-100 px-2 py-1 bg-blue-500 text-white rounded text-xs transition-opacity"
                            >
                              使用
                            </button>
                          </div>
                          <div className="flex items-center justify-between group">
                            <span>mirror.baidubce.com</span>
                            <button
                              onClick={() => setConfig({ ...config, registryMirror: 'mirror.baidubce.com' })}
                              className="opacity-0 group-hover:opacity-100 px-2 py-1 bg-blue-500 text-white rounded text-xs transition-opacity"
                            >
                              使用
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-blue-700 dark:text-blue-400 mt-2">
                          注意：部分镜像源可能需要认证或已失效，请根据实际情况选择
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 当前配置状态 */}
                  {config.registryMirror ? (
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-green-900 dark:text-green-300">
                          已配置镜像代理
                        </p>
                        <p className="text-xs text-green-700 dark:text-green-400 mt-1 font-mono">
                          {config.registryMirror}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-3 flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          未配置镜像代理，将使用 Docker Hub 官方地址
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 网络代理 Tab */}
              {activeTab === 'proxy' && (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      配置 HTTP/HTTPS 代理，让 Docker 通过代理拉取镜像
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      HTTP 代理
                    </label>
                    <input
                      type="text"
                      value={config.httpProxy}
                      onChange={(e) => setConfig({ ...config, httpProxy: e.target.value })}
                      placeholder="例如: http://127.0.0.1:7890"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg
                               bg-white dark:bg-slate-700 text-gray-900 dark:text-white
                               focus:ring-2 focus:ring-blue-500 focus:border-transparent
                               placeholder-gray-400 dark:placeholder-gray-500"
                    />
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      HTTP 协议的代理地址，需包含 http:// 前缀
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      HTTPS 代理
                    </label>
                    <input
                      type="text"
                      value={config.httpsProxy}
                      onChange={(e) => setConfig({ ...config, httpsProxy: e.target.value })}
                      placeholder="例如: http://127.0.0.1:7890"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg
                               bg-white dark:bg-slate-700 text-gray-900 dark:text-white
                               focus:ring-2 focus:ring-blue-500 focus:border-transparent
                               placeholder-gray-400 dark:placeholder-gray-500"
                    />
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      HTTPS 协议的代理地址，需包含 http:// 前缀
                    </p>
                  </div>

                  {/* 代理状态 */}
                  {(config.httpProxy || config.httpsProxy) ? (
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-green-900 dark:text-green-300">
                          已配置代理
                        </p>
                        {config.httpProxy && (
                          <p className="text-xs text-green-700 dark:text-green-400 mt-1">
                            HTTP: {config.httpProxy}
                          </p>
                        )}
                        {config.httpsProxy && (
                          <p className="text-xs text-green-700 dark:text-green-400 mt-1">
                            HTTPS: {config.httpsProxy}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-3 flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          未配置代理，Docker 将直连网络
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-slate-700">
          <button
            onClick={handleReset}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            disabled={saving}
          >
            重置
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            disabled={saving}
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg
                     transition-colors disabled:opacity-50 disabled:cursor-not-allowed
                     flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
}
