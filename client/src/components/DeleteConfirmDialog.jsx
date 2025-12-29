import { useState, useEffect } from 'react';
import { X, AlertTriangle, Copy, Check } from 'lucide-react';

export default function DeleteConfirmDialog({
  containerName,
  password,
  expiresIn = 300,
  onConfirm,
  onCancel,
}) {
  const [inputPassword, setInputPassword] = useState('');
  const [timeLeft, setTimeLeft] = useState(expiresIn);
  const [copied, setCopied] = useState(false);

  // 倒计时
  useEffect(() => {
    if (timeLeft <= 0) {
      onCancel();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onCancel]);

  // 复制密码
  const handleCopy = () => {
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 格式化时间
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isPasswordCorrect = inputPassword.toUpperCase() === password;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-40">
      <div className="bg-white dark:bg-slate-800 rounded-lg max-w-md w-full border border-gray-200 dark:border-slate-700">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-500 dark:text-red-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">确认删除容器</h3>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <p className="text-gray-700 dark:text-gray-300">
            即将删除容器 <span className="font-semibold text-gray-900 dark:text-white">"{containerName}"</span>
          </p>

          <div className="bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-300 dark:border-yellow-500/50 rounded-lg p-4">
            <p className="text-yellow-800 dark:text-yellow-400 text-sm font-medium mb-2">
              ⚠️ 为防止误删除，请输入以下密码：
            </p>

            {/* 密码显示 */}
            <div className="bg-gray-100 dark:bg-slate-900/50 rounded-lg p-4 mb-3">
              <div className="flex items-center justify-between">
                <code className="text-2xl font-mono font-bold text-green-600 dark:text-green-400 tracking-widest">
                  {password}
                </code>
                <button
                  onClick={handleCopy}
                  className="p-2 hover:bg-gray-200 dark:hover:bg-slate-700 rounded transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                  title="复制密码"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-green-400" />
                  ) : (
                    <Copy className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* 倒计时 */}
            <div className="text-center">
              <span className="text-yellow-800 dark:text-yellow-400 text-sm">
                密码将在 <span className="font-mono font-bold">{formatTime(timeLeft)}</span> 后失效
              </span>
            </div>
          </div>

          {/* 密码输入框 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              请输入上方密码确认删除
            </label>
            <input
              type="text"
              value={inputPassword}
              onChange={(e) => setInputPassword(e.target.value.toUpperCase())}
              placeholder="输入密码"
              className="w-full px-4 py-3 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg text-gray-900 dark:text-white font-mono text-lg tracking-widest text-center uppercase focus:outline-none focus:ring-2 focus:ring-red-500"
              autoFocus
              maxLength={8}
            />
            {inputPassword && !isPasswordCorrect && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">密码不正确</p>
            )}
            {isPasswordCorrect && (
              <p className="mt-2 text-sm text-green-600 dark:text-green-400">✓ 密码正确</p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-slate-700 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-900 dark:text-white rounded-lg transition-colors"
          >
            取消
          </button>
          <button
            onClick={() => onConfirm(inputPassword)}
            disabled={!isPasswordCorrect}
            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            确认删除
          </button>
        </div>
      </div>
    </div>
  );
}
