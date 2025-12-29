# 主题系统使用指南

## 概述

已为 Docker 中间件管理面板添加完整的深色/浅色主题切换功能。

## 功能特性

### 1. 双主题支持
- 🌙 **深色模式**：深色背景，柔和色彩，适合夜间使用
- ☀️ **浅色模式**：明亮背景，高对比度，适合日间使用

### 2. 主题持久化
- 自动保存用户选择到 localStorage
- 刷新页面保持主题设置

### 3. 平滑过渡
- 所有颜色变化都带有过渡动画
- 统一的视觉体验

## 使用方法

### 切换主题

点击右上角的主题切换按钮：
- 🌙 月亮图标：当前为深色模式，点击切换到浅色
- ☀️ 太阳图标：当前为浅色模式，点击切换到深色

## 技术实现

### 1. 主题Context (`useTheme.jsx`)

```javascript
import { useTheme } from '../hooks/useTheme';

function MyComponent() {
  const { theme, toggleTheme } = useTheme();

  // theme: 'dark' | 'light'
  // toggleTheme(): 切换主题
}
```

### 2. ThemeProvider

所有组件都包裹在 ThemeProvider 中：

```javascript
<ThemeProvider>
  <App />
</ThemeProvider>
```

### 3. Tailwind CSS 深色模式

配置使用 `class` 策略：

```javascript
// tailwind.config.js
export default {
  darkMode: 'class', // 使用 class 策略
  // ...
}
```

### 4. 样式类命名规范

使用 `dark:` 前缀定义深色模式样式：

```javascript
// 浅色: 白色背景，深色: 深灰背景
className="bg-white dark:bg-slate-800"

// 浅色: 深色文字，深色: 浅色文字
className="text-gray-900 dark:text-white"

// 浅色: 浅灰边框，深色: 深灰边框
className="border-gray-200 dark:border-slate-700"
```

## 颜色方案

### 浅色模式
```
背景色:
- 主背景: bg-gray-50
- 卡片: bg-white
- 次级背景: bg-gray-100

文字色:
- 主要文字: text-gray-900
- 次要文字: text-gray-600
- 禁用文字: text-gray-400

边框色:
- 默认边框: border-gray-200
- hover边框: border-gray-300
```

### 深色模式
```
背景色:
- 主背景: dark:bg-slate-900
- 卡片: dark:bg-slate-800
- 次级背景: dark:bg-slate-700

文字色:
- 主要文字: dark:text-white
- 次要文字: dark:text-gray-400
- 禁用文字: dark:text-gray-500

边框色:
- 默认边框: dark:border-slate-700
- hover边框: dark:border-slate-600
```

## 已更新组件

### 核心组件
- ✅ App.jsx - 主应用容器
- ✅ Dashboard.jsx - 仪表板
- ✅ ContainerList.jsx - 容器列表
- ✅ ConfirmDialog.jsx - 确认对话框
- ✅ ThemeToggle.jsx - 主题切换按钮

### 待更新组件
- CreateContainerModal.jsx
- DeleteConfirmDialog.jsx
- Toast.jsx
- 其他对话框组件

## 样式工具

### theme.js 辅助类

```javascript
import { themeClasses } from '../utils/theme';

// 使用预定义的主题类
<div className={themeClasses.card}>
  <p className={themeClasses.text.primary}>文字</p>
</div>
```

可用的辅助类：
- `themeClasses.bg.*` - 背景色
- `themeClasses.text.*` - 文字色
- `themeClasses.border.*` - 边框色
- `themeClasses.card` - 卡片样式
- `themeClasses.input` - 输入框样式
- `themeClasses.button.*` - 按钮样式
- `themeClasses.modal.*` - 模态框样式

## 示例代码

### 基础用法

```jsx
// 背景和文字
<div className="bg-white dark:bg-slate-800 text-gray-900 dark:text-white">
  内容
</div>

// 带过渡动画
<div className="bg-white dark:bg-slate-800 transition-colors">
  内容
</div>

// 边框
<div className="border border-gray-200 dark:border-slate-700">
  内容
</div>

// hover 效果
<button className="bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600">
  按钮
</button>
```

### 复杂示例

```jsx
// 卡片组件
<div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-gray-200 dark:border-slate-700 transition-colors">
  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
    标题
  </h3>
  <p className="text-gray-600 dark:text-gray-400">
    描述文字
  </p>
  <button className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
    操作
  </button>
</div>

// 表格
<table className="w-full">
  <thead className="bg-gray-50 dark:bg-slate-900/50">
    <tr>
      <th className="px-6 py-3 text-gray-500 dark:text-gray-400">列名</th>
    </tr>
  </thead>
  <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
    <tr className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
      <td className="px-6 py-4 text-gray-900 dark:text-white">数据</td>
    </tr>
  </tbody>
</table>
```

## 最佳实践

### 1. 始终使用过渡动画
```javascript
className="bg-white dark:bg-slate-800 transition-colors"
```

### 2. 保持对比度
- 浅色模式：深色文字 + 浅色背景
- 深色模式：浅色文字 + 深色背景

### 3. 统一颜色选择
- 主背景：gray-50 / slate-900
- 卡片：white / slate-800
- 次级：gray-100 / slate-700

### 4. 语义化颜色
- 成功：green-600 / green-500
- 错误：red-600 / red-500
- 警告：yellow-600 / yellow-500
- 信息：blue-600 / blue-500

### 5. 避免硬编码颜色
❌ 错误：
```javascript
className="bg-#1a1a1a text-#ffffff"
```

✅ 正确：
```javascript
className="bg-slate-900 dark:bg-slate-800 text-gray-900 dark:text-white"
```

## 测试清单

- [ ] 浅色模式下所有元素可见且美观
- [ ] 深色模式下所有元素可见且美观
- [ ] 切换主题平滑无闪烁
- [ ] 刷新页面保持主题设置
- [ ] 所有按钮在两种模式下可点击
- [ ] 所有文字在两种模式下可读
- [ ] Toast 通知在两种模式下可见
- [ ] 对话框在两种模式下可见

## 故障排除

### 主题不切换
- 检查是否使用了 ThemeProvider
- 检查 Tailwind 配置中的 darkMode 设置

### 样式不生效
- 确保 className 中使用了 `dark:` 前缀
- 检查是否有冲突的样式覆盖

### 颜色对比度低
- 浅色模式：使用 gray-900, gray-800
- 深色模式：使用 white, gray-100

## 扩展建议

1. **系统主题自动检测**
```javascript
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
```

2. **多主题支持**
- 添加自定义主题色
- 支持用户自定义颜色

3. **主题预设**
- 蓝色主题
- 绿色主题
- 紫色主题

4. **动画效果**
- 主题切换时的过渡动画
- 更流畅的视觉效果
