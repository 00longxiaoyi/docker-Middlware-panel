const express = require('express');
const cors = require('cors');
const Docker = require('dockerode');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const docker = new Docker({ socketPath: '/var/run/docker.sock' });

app.use(cors());
app.use(express.json());

// 配置文件路径
const CONFIG_FILE = path.join(__dirname, 'config.json');

// 默认配置
const DEFAULT_CONFIG = {
  registryMirror: '', // 空字符串表示使用 Docker Hub 官方地址
  httpProxy: '',      // HTTP 代理
  httpsProxy: ''      // HTTPS 代理
};

// 加载配置
function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = fs.readFileSync(CONFIG_FILE, 'utf8');
      return { ...DEFAULT_CONFIG, ...JSON.parse(data) };
    }
  } catch (error) {
    console.error('Failed to load config:', error);
  }
  return { ...DEFAULT_CONFIG };
}

// 保存配置
function saveConfig(config) {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
    return true;
  } catch (error) {
    console.error('Failed to save config:', error);
    return false;
  }
}

// 全局配置
let appConfig = loadConfig();

// 存储删除令牌（containerId -> { password, expiry }）
const deleteTokens = new Map();

// 生成随机8位密码
function generateDeletePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 排除易混淆字符
  let password = '';
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

// 清理过期的令牌
setInterval(() => {
  const now = Date.now();
  for (const [containerId, token] of deleteTokens.entries()) {
    if (token.expiry < now) {
      deleteTokens.delete(containerId);
    }
  }
}, 60000); // 每分钟清理一次

// 中间件配置模板
const MIDDLEWARE_CONFIGS = {
  mysql: {
    image: 'mysql',
    versions: ['5.7', '8.0', '8.3'],
    defaultPort: 3306,
    envVars: (config) => ({
      MYSQL_ROOT_PASSWORD: config.rootPassword,
      MYSQL_DATABASE: config.database || 'mydb',
      MYSQL_USER: config.user || 'myuser',
      MYSQL_PASSWORD: config.password
    }),
    volumePath: '/var/lib/mysql'
  },
  postgresql: {
    image: 'postgres',
    versions: ['13', '14', '15', '16'],
    defaultPort: 5432,
    envVars: (config) => ({
      POSTGRES_PASSWORD: config.password,
      POSTGRES_USER: config.user || 'postgres',
      POSTGRES_DB: config.database || 'postgres'
    }),
    volumePath: '/var/lib/postgresql/data'
  },
  redis: {
    image: 'redis',
    versions: ['6', '7'],
    defaultPort: 6379,
    envVars: (config) => ({}),
    cmd: (config) => config.password ? ['redis-server', '--requirepass', config.password] : undefined,
    volumePath: '/data'
  },
  mongodb: {
    image: 'mongo',
    versions: ['5', '6', '7'],
    defaultPort: 27017,
    envVars: (config) => ({
      MONGO_INITDB_ROOT_USERNAME: config.user || 'admin',
      MONGO_INITDB_ROOT_PASSWORD: config.password
    }),
    volumePath: '/data/db'
  }
};

// 存储 SSE 连接
const progressClients = new Map();

// SSE 进度推送端点
app.get('/api/containers/create-progress/:sessionId', (req, res) => {
  const { sessionId } = req.params;

  // 设置 SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  // 保存连接
  progressClients.set(sessionId, res);

  // 发送初始连接消息
  res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);

  // 清理连接
  req.on('close', () => {
    progressClients.delete(sessionId);
  });
});

// 获取所有容器
app.get('/api/containers', async (req, res) => {
  try {
    const containers = await docker.listContainers({ all: true });
    const middlewareContainers = containers.filter(container =>
      container.Labels['managed-by'] === 'middleware-panel'
    );

    const formattedContainers = middlewareContainers.map(container => ({
      id: container.Id,
      name: container.Names[0].replace('/', ''),
      image: container.Image,
      state: container.State,
      status: container.Status,
      ports: container.Ports,
      type: container.Labels['middleware-type'],
      created: container.Created
    }));

    res.json(formattedContainers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 创建容器
app.post('/api/containers', async (req, res) => {
  try {
    const { type, version, name, port, rootPassword, password, user, database, sessionId } = req.body;

    // 发送进度的辅助函数
    const sendProgress = (message, progress = null) => {
      if (sessionId && progressClients.has(sessionId)) {
        const client = progressClients.get(sessionId);
        client.write(`data: ${JSON.stringify({ type: 'progress', message, progress })}\n\n`);
      }
    };

    if (!MIDDLEWARE_CONFIGS[type]) {
      return res.status(400).json({ error: 'Unsupported middleware type' });
    }

    const config = MIDDLEWARE_CONFIGS[type];
    const containerName = name || `${type}-${Date.now()}`;
    const hostPort = port || config.defaultPort;

    // 准备环境变量
    const envVars = config.envVars({ rootPassword, password, user, database });
    const Env = Object.entries(envVars).map(([key, value]) => `${key}=${value}`);

    // 准备端口映射
    const ExposedPorts = {};
    ExposedPorts[`${config.defaultPort}/tcp`] = {};

    const HostConfig = {
      PortBindings: {},
      RestartPolicy: { Name: 'unless-stopped' }
    };
    HostConfig.PortBindings[`${config.defaultPort}/tcp`] = [{ HostPort: String(hostPort) }];

    // 创建数据卷
    const volumeName = `${containerName}-data`;
    await docker.createVolume({ Name: volumeName }).catch(() => {});

    HostConfig.Binds = [`${volumeName}:${config.volumePath}`];

    // 获取完整镜像名称（考虑镜像代理）
    const fullImageName = getFullImageName(config.image, version);

    // 创建容器配置
    const createOptions = {
      Image: fullImageName,
      name: containerName,
      Env,
      ExposedPorts,
      HostConfig,
      Labels: {
        'managed-by': 'middleware-panel',
        'middleware-type': type,
        'middleware-version': version
      }
    };

    // 添加 Redis 命令参数
    if (config.cmd) {
      const cmd = config.cmd({ password });
      if (cmd) createOptions.Cmd = cmd;
    }

    // 检查镜像是否已存在
    let imageExists = false;

    sendProgress('正在检查镜像...', 5);

    try {
      const images = await docker.listImages();
      imageExists = images.some(img =>
        img.RepoTags && (
          img.RepoTags.includes(fullImageName) ||
          img.RepoTags.includes(`${config.image}:${version}`)
        )
      );
    } catch (err) {
      console.error('Error checking images:', err);
    }

    // 只在镜像不存在时拉取
    if (!imageExists) {
      console.log(`Pulling image ${fullImageName}...`);
      sendProgress('正在拉取镜像...', 10);

      // 设置代理环境变量（如果配置了）
      const originalEnv = { ...process.env };
      if (appConfig.httpProxy) {
        process.env.HTTP_PROXY = appConfig.httpProxy;
        process.env.http_proxy = appConfig.httpProxy;
        console.log(`Using HTTP proxy: ${appConfig.httpProxy}`);
      }
      if (appConfig.httpsProxy) {
        process.env.HTTPS_PROXY = appConfig.httpsProxy;
        process.env.https_proxy = appConfig.httpsProxy;
        console.log(`Using HTTPS proxy: ${appConfig.httpsProxy}`);
      }

      try {
        // 用于跟踪拉取进度
        const layerProgress = new Map();
        let totalLayers = 0;

        await new Promise((resolve, reject) => {
          docker.pull(fullImageName, (err, stream) => {
            if (err) return reject(err);

            // 显示拉取进度
            docker.modem.followProgress(stream, (err, output) => {
              if (err) return reject(err);
              console.log(`Image ${fullImageName} pulled successfully`);
              sendProgress('镜像拉取完成', 80);
              resolve();
            }, (event) => {
              // 实时处理进度事件
              if (event.status && event.id) {
                const layerId = event.id;

                // 跟踪各层的进度
                if (event.status.includes('Pulling') || event.status.includes('Downloading') || event.status.includes('Extracting')) {
                  if (!layerProgress.has(layerId)) {
                    totalLayers++;
                    layerProgress.set(layerId, { current: 0, total: 0 });
                  }

                  if (event.progressDetail && event.progressDetail.current && event.progressDetail.total) {
                    layerProgress.set(layerId, {
                      current: event.progressDetail.current,
                      total: event.progressDetail.total
                    });
                  }
                }

                // 计算总体进度
                let totalCurrent = 0;
                let totalSize = 0;
                layerProgress.forEach(layer => {
                  totalCurrent += layer.current;
                  totalSize += layer.total;
                });

                const overallProgress = totalSize > 0 ? Math.round((totalCurrent / totalSize) * 70) + 10 : 10;

                // 发送进度更新
                const statusText = event.status + (event.progress ? ' ' + event.progress : '');
                sendProgress(statusText, overallProgress);
                console.log(`${layerId}: ${statusText}`);
              }
            });
          });
        });
      } finally {
        // 恢复原始环境变量
        if (appConfig.httpProxy) {
          if (originalEnv.HTTP_PROXY) {
            process.env.HTTP_PROXY = originalEnv.HTTP_PROXY;
            process.env.http_proxy = originalEnv.http_proxy;
          } else {
            delete process.env.HTTP_PROXY;
            delete process.env.http_proxy;
          }
        }
        if (appConfig.httpsProxy) {
          if (originalEnv.HTTPS_PROXY) {
            process.env.HTTPS_PROXY = originalEnv.HTTPS_PROXY;
            process.env.https_proxy = originalEnv.https_proxy;
          } else {
            delete process.env.HTTPS_PROXY;
            delete process.env.https_proxy;
          }
        }
      }
    } else {
      console.log(`Image ${fullImageName} already exists, skipping pull`);
    }

    // 创建并启动容器
    const container = await docker.createContainer(createOptions);
    await container.start();

    res.json({
      success: true,
      containerId: container.id,
      message: `${type} container created successfully`,
      connectionInfo: {
        host: 'localhost',
        port: hostPort,
        user: user || (type === 'mysql' ? 'myuser' : type === 'postgresql' ? 'postgres' : 'admin'),
        password: password || rootPassword
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 启动容器
app.post('/api/containers/:id/start', async (req, res) => {
  try {
    const container = docker.getContainer(req.params.id);
    await container.start();
    res.json({ success: true, message: 'Container started' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 停止容器
app.post('/api/containers/:id/stop', async (req, res) => {
  try {
    const container = docker.getContainer(req.params.id);
    await container.stop();
    res.json({ success: true, message: 'Container stopped' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 重启容器
app.post('/api/containers/:id/restart', async (req, res) => {
  try {
    const container = docker.getContainer(req.params.id);
    await container.restart();
    res.json({ success: true, message: 'Container restarted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 生成删除令牌
app.post('/api/containers/:id/delete-token', async (req, res) => {
  try {
    const containerId = req.params.id;
    const password = generateDeletePassword();
    const expiry = Date.now() + 5 * 60 * 1000; // 5分钟后过期

    // 存储令牌
    deleteTokens.set(containerId, { password, expiry });

    // 获取容器信息
    const container = docker.getContainer(containerId);
    const info = await container.inspect();
    const containerName = info.Name.replace('/', '');

    res.json({
      success: true,
      password,
      containerName,
      expiresIn: 300 // 秒
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 删除容器
app.delete('/api/containers/:id', async (req, res) => {
  try {
    const { removeVolume, password } = req.query;
    const containerId = req.params.id;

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

    const container = docker.getContainer(containerId);
    const info = await container.inspect();

    // 停止容器
    await container.stop().catch(() => {});

    // 获取卷名
    const volumeName = info.Mounts.find(m => m.Type === 'volume')?.Name;

    // 删除容器
    await container.remove();

    // 可选删除数据卷
    if (removeVolume === 'true' && volumeName) {
      const volume = docker.getVolume(volumeName);
      await volume.remove().catch(() => {});
    }

    res.json({ success: true, message: 'Container removed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 获取容器统计信息
app.get('/api/containers/:id/stats', async (req, res) => {
  try {
    const container = docker.getContainer(req.params.id);
    const stats = await container.stats({ stream: false });

    const cpuPercent = calculateCPUPercent(stats);
    const memoryUsage = stats.memory_stats.usage || 0;
    const memoryLimit = stats.memory_stats.limit || 0;
    const memoryPercent = (memoryUsage / memoryLimit) * 100;

    res.json({
      cpu: cpuPercent.toFixed(2),
      memory: {
        usage: (memoryUsage / 1024 / 1024).toFixed(2), // MB
        limit: (memoryLimit / 1024 / 1024).toFixed(2), // MB
        percent: memoryPercent.toFixed(2)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 获取容器日志
app.get('/api/containers/:id/logs', async (req, res) => {
  try {
    const container = docker.getContainer(req.params.id);
    const logs = await container.logs({
      stdout: true,
      stderr: true,
      tail: 100
    });
    res.json({ logs: logs.toString() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 获取中间件配置
app.get('/api/middleware-configs', (req, res) => {
  const configs = Object.entries(MIDDLEWARE_CONFIGS).map(([type, config]) => ({
    type,
    versions: config.versions,
    defaultPort: config.defaultPort
  }));
  res.json(configs);
});

// 辅助函数：计算 CPU 使用率
function calculateCPUPercent(stats) {
  const cpuDelta = stats.cpu_stats.cpu_usage.total_usage -
                   (stats.precpu_stats.cpu_usage?.total_usage || 0);
  const systemDelta = stats.cpu_stats.system_cpu_usage -
                      (stats.precpu_stats.system_cpu_usage || 0);
  const numberCpus = stats.cpu_stats.online_cpus || 1;

  if (systemDelta > 0 && cpuDelta > 0) {
    return (cpuDelta / systemDelta) * numberCpus * 100;
  }
  return 0;
}

// 获取完整的镜像名称（考虑镜像代理）
function getFullImageName(image, tag) {
  const imageName = `${image}:${tag}`;

  // 如果配置了镜像代理，替换仓库地址
  if (appConfig.registryMirror && appConfig.registryMirror.trim()) {
    // 移除 Docker Hub 默认的 library/ 前缀（如果存在）
    const cleanImage = image.replace(/^library\//, '');

    // 如果镜像名称中没有 '/'，说明是 Docker Hub 官方镜像，添加 library/ 前缀
    const imageWithNamespace = cleanImage.includes('/') ? cleanImage : `library/${cleanImage}`;

    // 移除镜像代理地址末尾的斜杠（如果有）
    const mirror = appConfig.registryMirror.replace(/\/$/, '');

    return `${mirror}/${imageWithNamespace}:${tag}`;
  }

  return imageName;
}

// 获取配置
app.get('/api/config', (req, res) => {
  res.json(appConfig);
});

// 更新配置
app.put('/api/config', (req, res) => {
  try {
    const { registryMirror, httpProxy, httpsProxy } = req.body;

    // 验证镜像代理地址格式（如果提供）
    if (registryMirror && registryMirror.trim()) {
      // 简单验证：不能包含协议前缀
      if (registryMirror.startsWith('http://') || registryMirror.startsWith('https://')) {
        return res.status(400).json({
          error: '镜像代理地址不应包含 http:// 或 https:// 前缀'
        });
      }
    }

    // 验证 HTTP/HTTPS 代理格式（如果提供）
    if (httpProxy && httpProxy.trim()) {
      if (!httpProxy.startsWith('http://') && !httpProxy.startsWith('https://')) {
        return res.status(400).json({
          error: 'HTTP 代理地址需包含 http:// 或 https:// 前缀'
        });
      }
    }

    if (httpsProxy && httpsProxy.trim()) {
      if (!httpsProxy.startsWith('http://') && !httpsProxy.startsWith('https://')) {
        return res.status(400).json({
          error: 'HTTPS 代理地址需包含 http:// 或 https:// 前缀'
        });
      }
    }

    appConfig = {
      ...appConfig,
      registryMirror: registryMirror || '',
      httpProxy: httpProxy || '',
      httpsProxy: httpsProxy || ''
    };

    if (saveConfig(appConfig)) {
      res.json({
        success: true,
        message: '配置已保存',
        config: appConfig
      });
    } else {
      res.status(500).json({ error: '保存配置失败' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
