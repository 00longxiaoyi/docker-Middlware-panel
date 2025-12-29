import { useState } from 'react';
import ContainerList from '../components/ContainerList';
import CreateContainerModal from '../components/CreateContainerModal';
import { Plus, RefreshCw } from 'lucide-react';

export default function Dashboard({ containers, middlewareConfigs, onRefresh }) {
  const [showCreateModal, setShowCreateModal] = useState(false);

  const runningCount = containers.filter(c => c.state === 'running').length;
  const stoppedCount = containers.filter(c => c.state === 'exited').length;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-gray-200 dark:border-slate-700 transition-colors">
          <div className="text-gray-600 dark:text-gray-400 text-sm">总容器数</div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{containers.length}</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-gray-200 dark:border-slate-700 transition-colors">
          <div className="text-gray-600 dark:text-gray-400 text-sm">运行中</div>
          <div className="text-3xl font-bold text-green-600 dark:text-green-500 mt-2">{runningCount}</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-gray-200 dark:border-slate-700 transition-colors">
          <div className="text-gray-600 dark:text-gray-400 text-sm">已停止</div>
          <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-500 mt-2">{stoppedCount}</div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">容器列表</h2>
        <div className="flex gap-3">
          <button
            onClick={onRefresh}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-900 dark:text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            刷新
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            创建容器
          </button>
        </div>
      </div>

      {/* Container List */}
      <ContainerList containers={containers} onRefresh={onRefresh} />

      {/* Create Modal */}
      {showCreateModal && (
        <CreateContainerModal
          middlewareConfigs={middlewareConfigs}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            onRefresh();
          }}
        />
      )}
    </div>
  );
}
