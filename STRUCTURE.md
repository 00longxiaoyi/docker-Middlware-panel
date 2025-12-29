# 项目结构

```
docker-Middleware-panel/
├── server/                      # 后端服务
│   └── index.js                # Express API 服务器
│
├── client/                      # 前端应用
│   ├── public/                 # 静态资源
│   ├── src/
│   │   ├── components/        # React 组件
│   │   │   ├── ContainerList.jsx         # 容器列表组件
│   │   │   └── CreateContainerModal.jsx  # 创建容器模态框
│   │   ├── pages/             # 页面组件
│   │   │   └── Dashboard.jsx  # 仪表板页面
│   │   ├── services/          # API 服务
│   │   │   └── api.js         # API 客户端
│   │   ├── App.jsx            # 应用根组件
│   │   ├── main.jsx           # 应用入口
│   │   └── index.css          # 全局样式
│   ├── index.html             # HTML 模板
│   ├── package.json           # 前端依赖
│   ├── vite.config.js         # Vite 配置
│   ├── tailwind.config.js     # Tailwind CSS 配置
│   ├── postcss.config.js      # PostCSS 配置
│   ├── Dockerfile             # 前端 Docker 镜像
│   └── nginx.conf             # Nginx 配置
│
├── package.json               # 后端依赖
├── docker-compose.yml         # Docker Compose 配置
├── Dockerfile.backend         # 后端 Docker 镜像
├── .env.example               # 环境变量示例
├── .env                       # 环境变量（本地）
├── .gitignore                # Git 忽略文件
├── .eslintrc.json            # ESLint 配置
├── setup.sh                  # 快速安装脚本
├── README.md                 # 项目说明
├── INSTALL.md                # 安装指南
├── USAGE.md                  # 使用指南
└── API.md                    # API 文档
```

## 目录说明

### 后端 (server/)

- **index.js**: Express 服务器，提供 RESTful API
  - Docker 容器管理
  - 中间件安装、启动、停止、删除
  - 容器状态监控和日志查询

### 前端 (client/)

- **components/**: 可复用的 React 组件
  - `ContainerList`: 显示和管理容器列表
  - `CreateContainerModal`: 创建新容器的表单

- **pages/**: 页面级组件
  - `Dashboard`: 主仪表板，包含统计和容器管理

- **services/**: API 调用封装
  - `api.js`: Axios 客户端和所有 API 方法

### 配置文件

- **package.json**: Node.js 项目配置和依赖
- **vite.config.js**: Vite 构建工具配置
- **tailwind.config.js**: Tailwind CSS 配置
- **docker-compose.yml**: 容器编排配置
- **.env**: 环境变量（PORT, CORS 等）

## 技术栈

### 后端
- **Node.js**: JavaScript 运行时
- **Express**: Web 框架
- **Dockerode**: Docker API 客户端
- **CORS**: 跨域资源共享
- **dotenv**: 环境变量管理

### 前端
- **React 18**: UI 框架
- **Vite**: 构建工具
- **Tailwind CSS**: CSS 框架
- **Axios**: HTTP 客户端
- **Lucide React**: 图标库

### 部署
- **Docker**: 容器化
- **Docker Compose**: 多容器编排
- **Nginx**: Web 服务器（生产环境）

## 数据流

```
用户操作 (React UI)
    ↓
API 请求 (Axios)
    ↓
Express 路由 (server/index.js)
    ↓
Dockerode (Docker API)
    ↓
Docker Engine
    ↓
容器操作 (MySQL/Redis/PostgreSQL/MongoDB)
```

## 开发工作流

1. **启动开发环境**: `npm run dev`
   - 后端: `http://localhost:5000`
   - 前端: `http://localhost:5173` (带热更新)

2. **修改代码**:
   - 后端: 修改 `server/index.js`，nodemon 自动重启
   - 前端: 修改 `client/src/`，Vite 热更新

3. **构建生产版本**:
   - 前端: `cd client && npm run build`
   - 输出: `client/dist/`

4. **Docker 部署**: `docker-compose up -d`
