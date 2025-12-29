import { useState } from 'react';
import { containerService } from '../services/api';
import { useToast } from '../hooks/useToast';
import ConfirmDialog from './ConfirmDialog';
import DeleteConfirmDialog from './DeleteConfirmDialog';
import { Play, Square, Trash2, RotateCw, AlertCircle, Terminal } from 'lucide-react';

export default function ContainerList({ containers, onRefresh }) {
  const toast = useToast();
  const [selectedContainer, setSelectedContainer] = useState(null);
  const [showLogs, setShowLogs] = useState(false);
  const [logs, setLogs] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(null);

  const handleAction = async (action, containerId) => {
    setActionLoading(containerId);
    try {
      switch (action) {
        case 'start':
          await containerService.startContainer(containerId);
          toast.success('容器已启动');
          break;
        case 'stop':
          await containerService.stopContainer(containerId);
          toast.success('容器已停止');
          break;
        case 'restart':
          await containerService.restartContainer(containerId);
          toast.success('容器已重启');
          break;
        case 'delete':
          // 不在这里处理删除，由 confirm dialog 处理
          return;
      }
      onRefresh();
    } catch (error) {
      toast.error('操作失败: ' + error.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteClick = async (containerId, containerName) => {
    try {
      setActionLoading(containerId);
      // 获取删除令牌
      const tokenData = await containerService.getDeleteToken(containerId);

      setDeleteDialog({
        type: 'password-confirm',
        containerId,
        containerName: tokenData.containerName,
        password: tokenData.password,
        expiresIn: tokenData.expiresIn,
      });
    } catch (error) {
      toast.error('获取删除令牌失败: ' + error.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handlePasswordConfirm = (password) => {
    const { containerId } = deleteDialog;
    setDeleteDialog({
      type: 'volume-confirm',
      containerId,
      password,
    });
  };

  const handleDeleteWithVolume = async (removeVolume) => {
    const { containerId, password } = deleteDialog;
    setDeleteDialog(null);
    setActionLoading(containerId);

    try {
      await containerService.deleteContainer(containerId, removeVolume, password);
      toast.success(removeVolume ? '容器和数据卷已删除' : '容器已删除，数据卷已保留');
      onRefresh();
    } catch (error) {
      toast.error('删除失败: ' + error.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleShowLogs = async (containerId) => {
    try {
      const data = await containerService.getContainerLogs(containerId);
      setLogs(data.logs);
      setSelectedContainer(containerId);
      setShowLogs(true);
    } catch (error) {
      toast.error('获取日志失败: ' + error.message);
    }
  };

  const getStatusBadge = (state) => {
    const styles = {
      running: 'bg-green-500/10 text-green-500 border-green-500/20',
      exited: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
      created: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    };
    const labels = {
      running: '运行中',
      exited: '已停止',
      created: '已创建',
    };
    return (
      <span className={`px-2 py-1 text-xs rounded border ${styles[state] || styles.exited}`}>
        {labels[state] || state}
      </span>
    );
  };

  const getTypeIcon = (type) => {
    const colors = {
      mysql: 'text-blue-400',
      postgresql: 'text-purple-400',
      redis: 'text-red-400',
      mongodb: 'text-green-400',
    };
    return <div className={`w-2 h-2 rounded-full ${colors[type] || 'bg-gray-400'}`} />;
  };

  if (containers.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg p-12 border border-gray-200 dark:border-slate-700 text-center transition-colors">
        <AlertCircle className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">还没有容器，点击"创建容器"开始</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-slate-900/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                类型
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                名称
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                镜像
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                端口
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                状态
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
            {containers.map((container) => (
              <tr key={container.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(container.type)}
                    <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">{container.type}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white font-medium">
                  {container.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                  {container.image}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                  {container.ports.length > 0
                    ? container.ports.map(p => p.PublicPort).filter(Boolean).join(', ')
                    : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(container.state)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex items-center gap-2">
                    {container.state === 'running' ? (
                      <>
                        <button
                          onClick={() => handleAction('stop', container.id)}
                          disabled={actionLoading === container.id}
                          className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-600 rounded text-yellow-500 hover:text-yellow-400 transition-colors disabled:opacity-50"
                          title="停止"
                        >
                          <Square className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleAction('restart', container.id)}
                          disabled={actionLoading === container.id}
                          className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-600 rounded text-blue-500 hover:text-blue-400 transition-colors disabled:opacity-50"
                          title="重启"
                        >
                          <RotateCw className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleAction('start', container.id)}
                        disabled={actionLoading === container.id}
                        className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-600 rounded text-green-500 hover:text-green-400 transition-colors disabled:opacity-50"
                        title="启动"
                      >
                        <Play className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleShowLogs(container.id)}
                      className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-600 rounded text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                      title="查看日志"
                    >
                      <Terminal className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(container.id, container.name)}
                      disabled={actionLoading === container.id}
                      className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-600 rounded text-red-500 hover:text-red-400 transition-colors disabled:opacity-50"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Logs Modal */}
      {showLogs && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-40">
          <div className="bg-white dark:bg-slate-800 rounded-lg max-w-4xl w-full max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">容器日志</h3>
              <button
                onClick={() => setShowLogs(false)}
                className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1">
              <pre className="text-sm text-gray-800 dark:text-gray-300 font-mono whitespace-pre-wrap">
                {logs || '暂无日志'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Dialogs */}
      {deleteDialog?.type === 'password-confirm' && (
        <DeleteConfirmDialog
          containerName={deleteDialog.containerName}
          password={deleteDialog.password}
          expiresIn={deleteDialog.expiresIn}
          onConfirm={handlePasswordConfirm}
          onCancel={() => setDeleteDialog(null)}
        />
      )}

      {deleteDialog?.type === 'volume-confirm' && (
        <ConfirmDialog
          title="数据卷处理"
          message={`是否同时删除数据卷？

• 删除：彻底清除所有数据（无法恢复）
• 保留：数据卷保留，可用于新容器`}
          confirmText="删除数据卷"
          cancelText="仅删除容器"
          type="warning"
          onConfirm={() => handleDeleteWithVolume(true)}
          onCancel={() => handleDeleteWithVolume(false)}
        />
      )}
    </>
  );
}
