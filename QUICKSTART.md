# 快速启动指南

## 5 分钟上手

### 第一步：克隆项目

如果你还没有项目代码，可以从仓库克隆：

```bash
git clone <repository-url>
cd docker-Middleware-panel
```

### 第二步：运行安装脚本

```bash
chmod +x setup.sh
./setup.sh
```

安装脚本会自动：
- 检查 Docker 和 Node.js 环境
- 安装所有依赖
- 创建配置文件

### 第三步：启动应用

```bash
npm run dev
```

这会同时启动：
- 后端服务器（端口 5000）
- 前端开发服务器（端口 5173）

### 第四步：访问面板

在浏览器打开：
```
http://localhost:5173
```

### 第五步：创建你的第一个容器

1. 点击右上角的 **"创建容器"** 按钮
2. 选择 **MySQL** 作为中间件类型
3. 选择版本 **8.0**
4. 填写密码（例如：`mypassword123`）
5. 点击 **"创建容器"** 按钮
6. 等待容器创建完成（会自动拉取镜像）
7. 创建成功！你会看到连接信息

### 第六步：连接数据库

使用你喜欢的数据库客户端（如 MySQL Workbench、DBeaver、TablePlus）：

```
Host: localhost
Port: 3306
Username: myuser
Password: mypassword123
Database: mydb
```

或使用命令行：

```bash
mysql -h localhost -P 3306 -u myuser -p
# 输入密码：mypassword123
```

## 常用操作

### 停止容器

在容器列表中，点击 **⏹️** 按钮停止容器

### 启动容器

在容器列表中，点击 **▶️** 按钮启动容器

### 查看日志

点击 **📝** 按钮查看容器运行日志，方便排查问题

### 删除容器

点击 **🗑️** 按钮删除容器
- 系统会询问是否删除数据卷
- 选择 **"否"** 保留数据，以后可以恢复
- 选择 **"是"** 彻底删除所有数据

## Docker Compose 快速部署

如果你想用 Docker 运行整个面板：

```bash
# 启动
docker-compose up -d

# 访问
http://localhost:3000

# 查看日志
docker-compose logs -f

# 停止
docker-compose down
```

## 故障排除

### 错误：Cannot connect to Docker daemon

**原因**：Docker 未运行或权限不足

**解决**：
```bash
# 启动 Docker
sudo systemctl start docker

# 添加用户到 docker 组
sudo usermod -aG docker $USER

# 重新登录或执行
newgrp docker
```

### 错误：Port 5000 already in use

**原因**：端口被占用

**解决**：
修改 `.env` 文件：
```env
PORT=5001
```

### 错误：Cannot pull image

**原因**：网络问题或 Docker Hub 访问受限

**解决**：
1. 检查网络连接
2. 配置 Docker 镜像加速器
3. 或手动拉取镜像：
```bash
docker pull mysql:8.0
```

## 下一步

- 📖 阅读 [USAGE.md](USAGE.md) 了解更多功能
- 🔧 查看 [API.md](API.md) 了解 API 接口
- 🏗️ 查看 [STRUCTURE.md](STRUCTURE.md) 了解项目结构
- 💡 提交 Issue 反馈问题或建议

## 小贴士

1. **自动刷新**：容器列表每 5 秒自动刷新
2. **容器命名**：留空容器名称会自动生成唯一名称
3. **数据安全**：所有数据都保存在 Docker 卷中，删除容器不会丢失数据（除非选择删除卷）
4. **多版本**：可以同时运行多个不同版本的同一中间件
5. **端口映射**：如果默认端口被占用，会自动提示修改

## 更多中间件

### PostgreSQL

适合需要高级功能的应用：
- 支持复杂查询
- JSON 数据类型
- 全文搜索

### Redis

高性能缓存和消息队列：
- 极快的读写速度
- 支持多种数据结构
- 发布/订阅功能

### MongoDB

文档型 NoSQL 数据库：
- 灵活的数据模型
- 水平扩展
- 适合非结构化数据

开始探索吧！
