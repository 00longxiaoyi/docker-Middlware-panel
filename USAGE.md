# 使用指南

## 快速开始

### 1. 安装中间件

1. 点击右上角 "创建容器" 按钮
2. 在弹出的对话框中选择：
   - **中间件类型**: MySQL / PostgreSQL / Redis / MongoDB
   - **版本**: 选择需要的版本
   - **容器名称**: 可选，留空将自动生成
   - **主机端口**: 可选，留空使用默认端口
   - 根据不同中间件填写必要的配置（密码等）
3. 点击 "创建容器" 按钮
4. 等待镜像拉取和容器创建
5. 创建成功后会显示连接信息

### 2. 管理容器

在容器列表中，每个容器都有以下操作：

- **▶️ 启动**: 启动已停止的容器
- **⏹️ 停止**: 停止正在运行的容器
- **🔄 重启**: 重启容器
- **📝 查看日志**: 查看容器运行日志
- **🗑️ 删除**: 删除容器（会提示是否删除数据卷）

### 3. 连接中间件

安装完成后，使用以下信息连接：

```
Host: localhost (或服务器IP)
Port: <配置的端口>
Username: <配置的用户名>
Password: <配置的密码>
```

## 详细功能

### MySQL

#### 支持版本
- 5.7
- 8.0
- 8.3

#### 配置项
- **Root 密码**: 必填
- **用户名**: 可选，默认 `myuser`
- **用户密码**: 必填
- **数据库名**: 可选，默认 `mydb`

#### 连接示例

**命令行**:
```bash
mysql -h localhost -P 3306 -u myuser -p
```

**应用配置**:
```
Host: localhost
Port: 3306
User: myuser
Password: your-password
Database: mydb
```

#### 管理操作

**修改密码**（在容器内）:
```bash
docker exec -it <container-name> mysql -u root -p
```

```sql
ALTER USER 'myuser'@'%' IDENTIFIED BY 'new-password';
FLUSH PRIVILEGES;
```

**创建新用户**:
```sql
CREATE USER 'newuser'@'%' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON mydb.* TO 'newuser'@'%';
FLUSH PRIVILEGES;
```

### PostgreSQL

#### 支持版本
- 13
- 14
- 15
- 16

#### 配置项
- **用户名**: 可选，默认 `postgres`
- **密码**: 必填
- **数据库名**: 可选，默认 `postgres`

#### 连接示例

**命令行**:
```bash
psql -h localhost -p 5432 -U postgres
```

**应用配置**:
```
Host: localhost
Port: 5432
User: postgres
Password: your-password
Database: postgres
```

#### 管理操作

**修改密码**:
```bash
docker exec -it <container-name> psql -U postgres
```

```sql
ALTER USER postgres WITH PASSWORD 'new-password';
```

**创建新用户和数据库**:
```sql
CREATE USER newuser WITH PASSWORD 'password';
CREATE DATABASE newdb OWNER newuser;
```

### Redis

#### 支持版本
- 6
- 7

#### 配置项
- **密码**: 可选，留空则无密码保护

#### 连接示例

**命令行**:
```bash
# 无密码
redis-cli -h localhost -p 6379

# 有密码
redis-cli -h localhost -p 6379 -a your-password
```

**应用配置**:
```
Host: localhost
Port: 6379
Password: your-password (如果设置了)
```

#### 管理操作

**在线修改密码**:
```bash
docker exec -it <container-name> redis-cli
```

```redis
CONFIG SET requirepass "new-password"
CONFIG REWRITE
```

### MongoDB

#### 支持版本
- 5
- 6
- 7

#### 配置项
- **Root 用户名**: 可选，默认 `admin`
- **Root 密码**: 必填

#### 连接示例

**命令行**:
```bash
mongosh "mongodb://admin:password@localhost:27017"
```

**应用配置**:
```
mongodb://admin:password@localhost:27017
```

#### 管理操作

**创建新用户**:
```bash
docker exec -it <container-name> mongosh -u admin -p
```

```javascript
use mydb
db.createUser({
  user: "newuser",
  pwd: "password",
  roles: [{ role: "readWrite", db: "mydb" }]
})
```

## 数据备份

### MySQL 备份

```bash
# 备份
docker exec <container-name> mysqldump -u root -p<password> mydb > backup.sql

# 恢复
docker exec -i <container-name> mysql -u root -p<password> mydb < backup.sql
```

### PostgreSQL 备份

```bash
# 备份
docker exec <container-name> pg_dump -U postgres mydb > backup.sql

# 恢复
docker exec -i <container-name> psql -U postgres mydb < backup.sql
```

### Redis 备份

```bash
# 触发保存
docker exec <container-name> redis-cli SAVE

# 复制 dump.rdb 文件
docker cp <container-name>:/data/dump.rdb ./backup.rdb
```

### MongoDB 备份

```bash
# 备份
docker exec <container-name> mongodump -u admin -p password --out /backup

# 复制备份文件
docker cp <container-name>:/backup ./mongo-backup

# 恢复
docker exec <container-name> mongorestore -u admin -p password /backup
```

## 数据持久化

所有容器都使用 Docker 卷进行数据持久化，删除容器时可以选择：

1. **保留数据卷**: 容器删除后数据仍然保存，重新创建同名容器可以继续使用
2. **删除数据卷**: 彻底清除数据，无法恢复

### 查看数据卷

```bash
# 列出所有卷
docker volume ls

# 查看卷详情
docker volume inspect <volume-name>
```

### 手动备份数据卷

```bash
# 备份
docker run --rm -v <volume-name>:/source -v $(pwd):/backup alpine tar czf /backup/volume-backup.tar.gz -C /source .

# 恢复
docker run --rm -v <volume-name>:/target -v $(pwd):/backup alpine tar xzf /backup/volume-backup.tar.gz -C /target
```

## 常见问题

### 容器启动失败

**原因**:
- 端口被占用
- 配置错误
- 权限不足

**解决方法**:
1. 查看容器日志
2. 检查端口占用
3. 验证配置参数
4. 重新创建容器

### 无法连接中间件

**原因**:
- 容器未启动
- 端口映射错误
- 防火墙阻止
- 密码错误

**解决方法**:
1. 确认容器状态为"运行中"
2. 检查端口映射
3. 检查防火墙规则
4. 验证用户名和密码

### 性能优化

**MySQL**:
- 调整 `innodb_buffer_pool_size`
- 优化 `max_connections`

**PostgreSQL**:
- 调整 `shared_buffers`
- 优化 `work_mem`

**Redis**:
- 配置 `maxmemory`
- 选择合适的淘汰策略

**MongoDB**:
- 创建合适的索引
- 配置 `wiredTiger` 缓存

## 安全建议

1. **使用强密码**: 所有中间件都应设置强密码
2. **限制访问**: 使用防火墙限制访问来源
3. **定期备份**: 设置自动备份计划
4. **及时更新**: 使用最新版本修复安全漏洞
5. **监控日志**: 定期查看容器日志，发现异常
6. **网络隔离**: 生产环境使用 Docker 网络隔离
7. **最小权限**: 不要使用 root 用户连接数据库

## 进阶使用

### 自定义配置文件

可以通过挂载配置文件来自定义中间件配置：

**MySQL**:
```yaml
volumes:
  - ./my.cnf:/etc/mysql/conf.d/my.cnf
```

**PostgreSQL**:
```yaml
volumes:
  - ./postgresql.conf:/etc/postgresql/postgresql.conf
```

**Redis**:
```yaml
volumes:
  - ./redis.conf:/usr/local/etc/redis/redis.conf
```

### 使用 Docker 网络

创建自定义网络连接多个容器：

```bash
# 创建网络
docker network create myapp-network

# 连接容器到网络
docker network connect myapp-network <container-name>
```

### 环境变量配置

通过环境变量调整运行参数：

```bash
docker run -e MYSQL_MAX_CONNECTIONS=500 ...
```
