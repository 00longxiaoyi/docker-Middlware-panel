# API 文档

## 基础信息

- **Base URL**: `http://localhost:5000/api`
- **Content-Type**: `application/json`

## 端点

### 1. 获取所有容器

获取所有由面板管理的中间件容器列表。

**请求**:
```http
GET /api/containers
```

**响应**:
```json
[
  {
    "id": "abc123",
    "name": "mysql-1234567890",
    "image": "mysql:8.0",
    "state": "running",
    "status": "Up 2 hours",
    "ports": [
      {
        "IP": "0.0.0.0",
        "PrivatePort": 3306,
        "PublicPort": 3306,
        "Type": "tcp"
      }
    ],
    "type": "mysql",
    "created": 1703123456
  }
]
```

### 2. 创建容器

创建并启动新的中间件容器。

**请求**:
```http
POST /api/containers
Content-Type: application/json
```

**请求体**:
```json
{
  "type": "mysql",
  "version": "8.0",
  "name": "my-mysql",
  "port": 3306,
  "rootPassword": "rootpass123",
  "user": "myuser",
  "password": "userpass123",
  "database": "mydb"
}
```

**参数说明**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| type | string | 是 | 中间件类型: mysql, postgresql, redis, mongodb |
| version | string | 是 | 版本号 |
| name | string | 否 | 容器名称，留空自动生成 |
| port | number | 否 | 主机端口，留空使用默认端口 |
| rootPassword | string | 条件 | MySQL/MongoDB root密码（必填） |
| password | string | 条件 | 用户密码（MySQL/PostgreSQL/MongoDB必填） |
| user | string | 否 | 用户名 |
| database | string | 否 | 数据库名 |

**响应**:
```json
{
  "success": true,
  "containerId": "abc123",
  "message": "mysql container created successfully",
  "connectionInfo": {
    "host": "localhost",
    "port": 3306,
    "user": "myuser",
    "password": "userpass123"
  }
}
```

### 3. 启动容器

**请求**:
```http
POST /api/containers/:id/start
```

**响应**:
```json
{
  "success": true,
  "message": "Container started"
}
```

### 4. 停止容器

**请求**:
```http
POST /api/containers/:id/stop
```

**响应**:
```json
{
  "success": true,
  "message": "Container stopped"
}
```

### 5. 重启容器

**请求**:
```http
POST /api/containers/:id/restart
```

**响应**:
```json
{
  "success": true,
  "message": "Container restarted"
}
```

### 6. 删除容器

**请求**:
```http
DELETE /api/containers/:id?removeVolume=false
```

**查询参数**:
- `removeVolume`: boolean - 是否同时删除数据卷

**响应**:
```json
{
  "success": true,
  "message": "Container removed"
}
```

### 7. 获取容器统计信息

**请求**:
```http
GET /api/containers/:id/stats
```

**响应**:
```json
{
  "cpu": "2.45",
  "memory": {
    "usage": "256.50",
    "limit": "2048.00",
    "percent": "12.53"
  }
}
```

### 8. 获取容器日志

**请求**:
```http
GET /api/containers/:id/logs
```

**响应**:
```json
{
  "logs": "2024-01-01 10:00:00 [Note] Server started\n..."
}
```

### 9. 获取中间件配置

获取支持的中间件类型和版本信息。

**请求**:
```http
GET /api/middleware-configs
```

**响应**:
```json
[
  {
    "type": "mysql",
    "versions": ["5.7", "8.0", "8.3"],
    "defaultPort": 3306
  },
  {
    "type": "postgresql",
    "versions": ["13", "14", "15", "16"],
    "defaultPort": 5432
  },
  {
    "type": "redis",
    "versions": ["6", "7"],
    "defaultPort": 6379
  },
  {
    "type": "mongodb",
    "versions": ["5", "6", "7"],
    "defaultPort": 27017
  }
]
```

## 错误处理

所有错误响应格式：

```json
{
  "error": "Error message here"
}
```

**常见错误码**:

- `400`: 请求参数错误
- `404`: 容器不存在
- `500`: 服务器内部错误

## 示例

### 创建 MySQL 容器

```bash
curl -X POST http://localhost:5000/api/containers \
  -H "Content-Type: application/json" \
  -d '{
    "type": "mysql",
    "version": "8.0",
    "name": "my-mysql",
    "port": 3306,
    "rootPassword": "root123",
    "user": "app",
    "password": "app123",
    "database": "appdb"
  }'
```

### 创建 Redis 容器

```bash
curl -X POST http://localhost:5000/api/containers \
  -H "Content-Type: application/json" \
  -d '{
    "type": "redis",
    "version": "7",
    "port": 6379,
    "password": "redis123"
  }'
```

### 停止容器

```bash
curl -X POST http://localhost:5000/api/containers/abc123/stop
```

### 删除容器（包含数据卷）

```bash
curl -X DELETE "http://localhost:5000/api/containers/abc123?removeVolume=true"
```
