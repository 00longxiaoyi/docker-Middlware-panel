# 换行符渲染问题修复

## 问题描述

在某些对话框和提示中，换行符 `\n` 被显示为文字字符串 `\n`，而不是真正的换行。

## 问题原因

在 JSX 中，字符串字面量中的 `\n` 转义序列不会被正确解析为换行符。

### 错误示例

```javascript
// ❌ 错误 - \n 会被显示为文字
message="第一行\n第二行"
```

### 正确示例

```javascript
// ✅ 正确 - 使用模板字符串的真实换行
message={`第一行
第二行`}
```

## 修复位置

### 1. ContainerList.jsx - 数据卷处理对话框

**修复前**：
```javascript
message="是否同时删除数据卷？\n\n• 删除：彻底清除所有数据（无法恢复）\n• 保留：数据卷保留，可用于新容器"
```

**修复后**：
```javascript
message={`是否同时删除数据卷？

• 删除：彻底清除所有数据（无法恢复）
• 保留：数据卷保留，可用于新容器`}
```

### 2. CreateContainerModal.jsx - 创建成功提示

**修复前**：
```javascript
const connectionInfo = `连接信息：\nHost: ${host}\nPort: ${port}`;
toast.success(`容器创建成功！\n\n${connectionInfo}`, 10000);
```

**修复后**：
```javascript
const connectionInfo = `连接信息：
Host: ${host}
Port: ${port}
User: ${user}
Password: ${password}`;

toast.success(`容器创建成功！

${connectionInfo}`, 10000);
```

## 技术说明

### JavaScript 字符串换行规则

1. **双引号字符串**：`"text\ntext"` - `\n` 是转义序列，在 JS 中会换行，但在 JSX 属性中可能不会正确渲染
2. **模板字符串**：`` `text
text` `` - 真实换行符，在任何地方都能正确工作

### CSS 换行处理

ConfirmDialog 和 Toast 组件都使用了 `whitespace-pre-line` CSS 类：

```css
whitespace-pre-line
/* 等价于 */
white-space: pre-line;
```

这个 CSS 属性的作用：
- 保留换行符（`\n`）
- 折叠连续空格
- 允许自动换行

但前提是换行符必须是真实的换行符（Unicode U+000A），而不是字符串 `\n`。

## 测试验证

### 测试场景

1. **数据卷处理对话框**
   - 点击删除容器
   - 输入密码
   - 查看"数据卷处理"对话框
   - ✅ 应该看到正确的换行和列表格式

2. **创建容器成功提示**
   - 创建新容器
   - ✅ 成功提示应该显示多行连接信息，每行独立

### 预期效果

**数据卷处理对话框**：
```
是否同时删除数据卷？

• 删除：彻底清除所有数据（无法恢复）
• 保留：数据卷保留，可用于新容器
```

**创建成功提示**：
```
容器创建成功！

连接信息：
Host: localhost
Port: 3306
User: myuser
Password: mypassword
```

## 最佳实践

### 在 JSX 中使用多行文本

1. **简短文本**：使用模板字符串
```javascript
<p>{`第一行
第二行
第三行`}</p>
```

2. **动态内容**：结合模板字符串和变量
```javascript
<p>{`标题

• 项目 1: ${value1}
• 项目 2: ${value2}`}</p>
```

3. **复杂内容**：使用数组和 map
```javascript
<div>
  {['第一行', '第二行', '第三行'].map((line, i) => (
    <p key={i}>{line}</p>
  ))}
</div>
```

4. **组件化**：拆分为多个元素
```javascript
<div>
  <p>第一行</p>
  <p>第二行</p>
  <p>第三行</p>
</div>
```

## 相关文件

- `client/src/components/ContainerList.jsx` - 数据卷处理对话框
- `client/src/components/CreateContainerModal.jsx` - 创建成功提示
- `client/src/components/ConfirmDialog.jsx` - 确认对话框组件（已正确使用 whitespace-pre-line）
- `client/src/components/Toast.jsx` - Toast 通知组件（已正确使用 whitespace-pre-line）

## 注意事项

1. **一致性**：整个项目中使用模板字符串处理多行文本
2. **可读性**：在模板字符串中使用真实换行提高代码可读性
3. **编辑器**：确保编辑器不会自动转义换行符
4. **Prettier**：配置 Prettier 保留模板字符串中的换行

## Prettier 配置建议

```json
{
  "printWidth": 100,
  "singleQuote": true,
  "trailingComma": "es5",
  "arrowParens": "avoid",
  "proseWrap": "preserve"
}
```

`proseWrap: "preserve"` 确保 Prettier 不会重新格式化模板字符串中的文本。
