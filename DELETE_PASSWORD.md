# 删除密码保护功能

## 概述

为防止误删除容器，现在删除操作需要输入系统生成的随机密码进行二次确认。

## 功能特性

### 1. 随机密码生成
- 8位字符密码
- 使用大写字母和数字（排除易混淆字符：0、O、1、I、L）
- 每次删除操作生成唯一密码

### 2. 密码有效期
- 有效期：5分钟
- 倒计时显示
- 过期自动失效，需重新获取

### 3. 用户友好设计
- 大号密码显示
- 一键复制功能
- 实时验证输入
- 自动转换为大写

## 使用流程

### 用户操作流程

1. **点击删除按钮**
   - 系统生成8位随机密码
   - 显示密码确认对话框

2. **查看并输入密码**
   ```
   ┌─────────────────────────────────┐
   │ ⚠️ 确认删除容器                │
   ├─────────────────────────────────┤
   │ 即将删除容器 "mysql-123"       │
   │                                 │
   │ ⚠️ 为防止误删除，请输入密码：  │
   │                                 │
   │  ┌──────────────────────┐      │
   │  │   A3K7N2P9   📋     │      │
   │  └──────────────────────┘      │
   │                                 │
   │  密码将在 4:53 后失效          │
   │                                 │
   │  请输入上方密码确认删除        │
   │  ┌──────────────────────┐      │
   │  │ [输入框]              │      │
   │  └──────────────────────┘      │
   │                                 │
   │  [取消]      [确认删除]        │
   └─────────────────────────────────┘
   ```

3. **输入密码**
   - 输入框自动转大写
   - 实时验证正确性
   - ✓ 密码正确 / ✗ 密码不正确

4. **确认删除**
   - 密码正确后按钮可用
   - 选择是否删除数据卷
   - 完成删除操作

## 技术实现

### 后端实现

**文件**: `server/index.js`

#### 1. 密码生成函数

```javascript
function generateDeletePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 排除易混淆字符
  let password = '';
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}
```

#### 2. 令牌存储

```javascript
// 存储删除令牌（containerId -> { password, expiry }）
const deleteTokens = new Map();

// 自动清理过期令牌
setInterval(() => {
  const now = Date.now();
  for (const [containerId, token] of deleteTokens.entries()) {
    if (token.expiry < now) {
      deleteTokens.delete(containerId);
    }
  }
}, 60000); // 每分钟清理一次
```

#### 3. API 端点

**生成删除令牌**
```http
POST /api/containers/:id/delete-token

Response:
{
  "success": true,
  "password": "A3K7N2P9",
  "containerName": "mysql-123",
  "expiresIn": 300
}
```

**删除容器（需要密码）**
```http
DELETE /api/containers/:id?password=A3K7N2P9&removeVolume=false

成功: { "success": true, "message": "Container removed" }
失败: { "error": "删除密码错误" }
```

#### 4. 密码验证

```javascript
// 验证删除密码
const token = deleteTokens.get(containerId);
if (!token) {
  return res.status(400).json({ error: '请先获取删除令牌' });
}

if (token.expiry < Date.now()) {
  deleteTokens.delete(containerId);
  return res.status(400).json({ error: '删除令牌已过期，请重新获取' });
}

if (token.password !== password) {
  return res.status(403).json({ error: '删除密码错误' });
}

// 验证通过，删除令牌
deleteTokens.delete(containerId);
```

### 前端实现

**文件**: `client/src/components/DeleteConfirmDialog.jsx`

#### 主要功能

1. **密码显示**
   - 大号等宽字体
   - 复制按钮
   - 复制成功提示

2. **倒计时**
   ```javascript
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
   ```

3. **密码验证**
   ```javascript
   const isPasswordCorrect = inputPassword.toUpperCase() === password;
   ```

4. **输入处理**
   - 自动转大写
   - 最大长度限制
   - 实时验证反馈

## 安全特性

### 1. 时间限制
- 5分钟有效期
- 自动过期失效
- 防止长时间暴露

### 2. 一次性使用
- 密码使用后立即失效
- 无法重复使用
- 每次删除需重新获取

### 3. 服务端验证
- 所有验证在服务端进行
- 前端验证仅为用户体验
- 无法绕过密码验证

### 4. 内存存储
- 令牌存储在内存中
- 服务器重启自动清空
- 不持久化敏感信息

## 错误处理

### 可能的错误

1. **获取令牌失败**
   ```
   toast.error('获取删除令牌失败: ' + error.message);
   ```

2. **令牌过期**
   ```
   { "error": "删除令牌已过期，请重新获取" }
   ```

3. **密码错误**
   ```
   { "error": "删除密码错误" }
   ```

4. **令牌不存在**
   ```
   { "error": "请先获取删除令牌" }
   ```

## 使用示例

### 正常流程

```javascript
// 1. 用户点击删除
handleDeleteClick('container-id-123', 'mysql-123')

// 2. 获取删除令牌
const tokenData = await containerService.getDeleteToken('container-id-123');
// => { password: "A3K7N2P9", containerName: "mysql-123", expiresIn: 300 }

// 3. 显示密码对话框
<DeleteConfirmDialog
  containerName="mysql-123"
  password="A3K7N2P9"
  expiresIn={300}
  onConfirm={handlePasswordConfirm}
  onCancel={handleCancel}
/>

// 4. 用户输入密码并确认
handlePasswordConfirm("A3K7N2P9")

// 5. 选择是否删除数据卷
handleDeleteWithVolume(removeVolume=false)

// 6. 删除容器（带密码）
await containerService.deleteContainer('container-id-123', false, "A3K7N2P9")
```

## 配置选项

### 可调整参数

**后端** (`server/index.js`):

```javascript
// 密码长度
const PASSWORD_LENGTH = 8;

// 有效期（毫秒）
const TOKEN_EXPIRY = 5 * 60 * 1000; // 5分钟

// 清理间隔（毫秒）
const CLEANUP_INTERVAL = 60000; // 1分钟

// 字符集
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
```

## 对比

### 修改前
```javascript
// ❌ 只需点击两次确认
1. 点击删除按钮
2. 确认删除对话框 -> 确定
3. 选择是否删除数据卷 -> 确定
// 容易误删除
```

### 修改后
```javascript
// ✅ 需要输入随机密码
1. 点击删除按钮
2. 查看生成的随机密码
3. 手动输入密码（防止误操作）
4. 密码验证通过
5. 选择是否删除数据卷
// 有效防止误删除
```

## 用户体验优化

1. **复制功能**: 一键复制密码到剪贴板
2. **倒计时**: 实时显示剩余时间
3. **自动转换**: 输入自动转大写
4. **实时反馈**: 密码正确性即时提示
5. **自动聚焦**: 打开对话框自动聚焦输入框
6. **等宽字体**: 密码使用等宽字体便于识别

## 注意事项

1. 密码在客户端和服务端都会验证
2. 服务端重启会清空所有令牌
3. 多次输入错误不会锁定（因为密码随机生成）
4. 过期后需要重新点击删除按钮获取新密码
5. 密码区分大小写（虽然只有大写字母）

## 扩展建议

将来可以添加的功能：

1. **自定义有效期**: 允许管理员配置令牌有效期
2. **删除日志**: 记录所有删除操作
3. **多因素认证**: 发送验证码到邮箱/手机
4. **审批流程**: 重要容器需要审批
5. **回收站**: 软删除，可恢复
