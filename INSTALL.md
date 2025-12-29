# 安装指南

## 方式一：本地开发环境

### 前置要求

- Node.js 16+
- Docker 已安装并运行
- npm 或 yarn

### 安装步骤

1. **安装后端依赖**
```bash
npm install
```

2. **安装前端依赖**
```bash
cd client
npm install
cd ..
```

3. **配置环境变量**
```bash
cp .env.example .env
# 根据需要修改 .env 文件
```

4. **启动开发服务器**
```bash
npm run dev
```

这将同时启动后端（5000端口）和前端（5173端口）。

5. **访问应用**
```
http://localhost:5173
```

## 方式二：Docker Compose 部署

### 前置要求

- Docker
- Docker Compose

### 部署步骤

1. **构建并启动**
```bash
docker-compose up -d
```

2. **访问应用**
```
http://localhost:3000
```

3. **查看日志**
```bash
# 查看所有服务日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f backend
docker-compose logs -f frontend
```

4. **停止服务**
```bash
docker-compose down
```

5. **重启服务**
```bash
docker-compose restart
```

## 方式三：生产环境部署

### 1. 构建前端

```bash
cd client
npm install
npm run build
cd ..
```

### 2. 启动后端

```bash
npm install --production
PORT=5000 node server/index.js
```

### 3. 使用 Nginx 托管前端

将 `client/dist` 目录的内容部署到 Nginx，并配置反向代理：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /path/to/client/dist;
    index index.html;

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 权限配置

### Docker Socket 权限

确保运行应用的用户有权限访问 Docker socket：

```bash
# 将用户添加到 docker 组
sudo usermod -aG docker $USER

# 或者临时修改 socket 权限（不推荐）
sudo chmod 666 /var/run/docker.sock
```

## 故障排除

### 无法连接到 Docker

**错误**: `Cannot connect to the Docker daemon`

**解决方案**:
1. 确保 Docker 服务正在运行
2. 检查 Docker socket 路径是否正确
3. 验证用户权限

### 端口冲突

**错误**: `Port already in use`

**解决方案**:
1. 修改 `.env` 文件中的端口配置
2. 或停止占用端口的服务

### CORS 错误

**解决方案**:
确保 `.env` 文件中的 `CORS_ORIGIN` 配置正确。

## 更新应用

### 本地开发

```bash
git pull
npm install
cd client && npm install && cd ..
npm run dev
```

### Docker Compose

```bash
git pull
docker-compose down
docker-compose build
docker-compose up -d
```
