// 主题样式辅助函数
export const themeClasses = {
  // 背景色
  bg: {
    primary: 'bg-white dark:bg-slate-800',
    secondary: 'bg-gray-50 dark:bg-slate-900',
    hover: 'hover:bg-gray-100 dark:hover:bg-slate-700',
  },

  // 文字颜色
  text: {
    primary: 'text-gray-900 dark:text-white',
    secondary: 'text-gray-600 dark:text-gray-400',
    muted: 'text-gray-500 dark:text-gray-500',
  },

  // 边框
  border: {
    default: 'border-gray-200 dark:border-slate-700',
    hover: 'hover:border-gray-300 dark:hover:border-slate-600',
  },

  // 卡片
  card: 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700',

  // 输入框
  input: 'bg-gray-50 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400',

  // 按钮
  button: {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-900 dark:text-white',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
  },

  // Modal/Dialog
  modal: {
    overlay: 'bg-black/50 dark:bg-black/70',
    container: 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700',
  },
};
