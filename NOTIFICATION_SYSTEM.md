# 通知系统说明

## 概述

已将所有浏览器原生的 `alert` 和 `confirm` 替换为现代化的自定义通知组件。

## 新增组件

### 1. Toast 通知组件

**文件**: `client/src/components/Toast.jsx`

优雅的滑入式通知，支持 4 种类型：
- ✅ **success** - 成功提示（绿色）
- ❌ **error** - 错误提示（红色）
- ⚠️ **warning** - 警告提示（黄色）
- ℹ️ **info** - 信息提示（蓝色）

特性：
- 从右侧滑入动画
- 自动消失（可配置时长）
- 手动关闭按钮
- 支持多行文本
- 毛玻璃背景效果

### 2. ConfirmDialog 确认对话框

**文件**: `client/src/components/ConfirmDialog.jsx`

替代原生 `confirm` 的模态对话框：
- 可自定义标题、消息、按钮文本
- 支持 3 种类型：warning、danger、info
- 支持多行文本
- 优雅的动画效果

### 3. useToast Hook

**文件**: `client/src/hooks/useToast.jsx`

全局通知管理系统，提供便捷的 API：

```javascript
import { useToast } from '../hooks/useToast';

function MyComponent() {
  const toast = useToast();

  // 显示成功提示
  toast.success('操作成功！');

  // 显示错误提示
  toast.error('操作失败：' + error.message);

  // 显示警告
  toast.warning('请注意...');

  // 显示信息
  toast.info('提示信息');

  // 自定义持续时间（毫秒）
  toast.success('创建成功！', 10000); // 10秒后自动消失
}
```

## 使用示例

### 容器操作成功提示

```javascript
// 启动容器
await containerService.startContainer(containerId);
toast.success('容器已启动');

// 停止容器
await containerService.stopContainer(containerId);
toast.success('容器已停止');

// 重启容器
await containerService.restartContainer(containerId);
toast.success('容器已重启');
```

### 容器创建成功

```javascript
const result = await containerService.createContainer(formData);
const connectionInfo = `连接信息：
Host: ${result.connectionInfo.host}
Port: ${result.connectionInfo.port}
User: ${result.connectionInfo.user}
Password: ${result.connectionInfo.password}`;

toast.success(`容器创建成功！\n\n${connectionInfo}`, 10000);
```

### 错误处理

```javascript
try {
  await containerService.deleteContainer(containerId);
  toast.success('容器已删除');
} catch (error) {
  toast.error('删除失败: ' + error.message);
}
```

### 删除确认对话框

```javascript
// 第一步：确认删除
<ConfirmDialog
  title="确认删除"
  message={`确定要删除容器 "${containerName}" 吗？\n\n此操作将停止并删除容器。`}
  confirmText="继续"
  cancelText="取消"
  type="danger"
  onConfirm={handleDeleteConfirm}
  onCancel={() => setConfirmDialog(null)}
/>

// 第二步：确认是否删除数据卷
<ConfirmDialog
  title="数据卷处理"
  message="是否同时删除数据卷？\n\n• 删除：彻底清除所有数据（无法恢复）\n• 保留：数据卷保留，可用于新容器"
  confirmText="删除数据卷"
  cancelText="仅删除容器"
  type="warning"
  onConfirm={() => handleDeleteWithVolume(true)}
  onCancel={() => handleDeleteWithVolume(false)}
/>
```

## 视觉效果

### Toast 通知

```
┌─────────────────────────────────┐
│ ✓  容器创建成功！               │
│                                  │
│    连接信息：                   │
│    Host: localhost              │
│    Port: 3306                   │
│    User: myuser                 │
│    Password: ••••••             │  ✕
└─────────────────────────────────┘
```

### 确认对话框

```
┌───────────────────────────────────┐
│  ⚠️  确认删除                     │
├───────────────────────────────────┤
│  确定要删除容器 "mysql-123" 吗？ │
│                                   │
│  此操作将停止并删除容器。        │
├───────────────────────────────────┤
│     [取消]        [继续]         │
└───────────────────────────────────┘
```

## 对比

### 修改前

```javascript
// ❌ 原生 alert - 丑陋、阻塞
alert('容器创建成功！\n\nHost: localhost\nPort: 3306');

// ❌ 原生 confirm - 功能有限
if (confirm('确定删除？')) {
  if (confirm('同时删除数据卷？')) {
    // ...
  }
}
```

### 修改后

```javascript
// ✅ Toast - 优雅、非阻塞
toast.success(`容器创建成功！\n\n连接信息：\n...`, 10000);

// ✅ ConfirmDialog - 可定制、用户友好
<ConfirmDialog
  title="确认删除"
  message="确定要删除容器吗？"
  type="danger"
  onConfirm={handleConfirm}
  onCancel={handleCancel}
/>
```

## 特性对比

| 特性 | 原生 alert/confirm | 自定义组件 |
|------|-------------------|-----------|
| 外观 | 系统默认样式 | ✅ 统一深色主题 |
| 动画 | 无 | ✅ 滑入/淡入动画 |
| 图标 | 无 | ✅ 状态图标 |
| 多行文本 | 支持但难看 | ✅ 优雅排版 |
| 自定义按钮 | 不支持 | ✅ 完全自定义 |
| 自动消失 | 不支持 | ✅ 可配置时长 |
| 多个通知 | 只能一个 | ✅ 支持堆叠 |
| 页面阻塞 | 是 | ✅ 非阻塞 |

## 文件清单

```
client/src/
├── components/
│   ├── Toast.jsx              # Toast 通知组件
│   ├── ConfirmDialog.jsx      # 确认对话框组件
│   ├── ContainerList.jsx      # ✅ 已更新使用 Toast
│   └── CreateContainerModal.jsx # ✅ 已更新使用 Toast
├── hooks/
│   └── useToast.jsx           # Toast 管理 Hook
└── App.jsx                    # ✅ 已添加 ToastProvider
```

## 注意事项

1. **ToastProvider 必须包裹应用**：已在 `App.jsx` 中添加
2. **Toast 自动消失时间**：默认 5 秒，可自定义
3. **多个 Toast**：会在右上角堆叠显示
4. **确认对话框**：建议使用两步确认重要操作

## 扩展建议

将来可以添加的功能：

1. **持久化通知**：设置 `duration: 0` 不自动消失
2. **通知音效**：重要操作加入声音提示
3. **通知历史**：记录所有通知历史
4. **通知位置**：支持左上、左下、右下等位置
5. **Loading Toast**：显示加载进度的特殊通知
6. **自定义图标**：支持自定义通知图标
