# 送货单管理系统 (Delivery Note System)

## 🛠 技术栈
- Frontend: React + TailwindCSS + Vite + Electron (Support)
- Backend: Node.js + Express + Prisma ORM
- Database: MySQL 8.0

## 🚀 启动指南 (How to Run)
1. 确保 Docker Desktop 已启动。
2. 在根目录执行：`docker compose up --build`
3. 等待容器启动完成...（首次启动会自动迁移数据库并填充测试数据，约需 30 秒）

## 🖥 桌面端启动指南 (Electron)

本系统支持 Windows/Mac 桌面客户端模式。请按照以下步骤启动：

1. 确保 Docker 服务已启动 (步骤如上)。
2. 在宿主机（本地终端）进入 `frontend` 目录：
   ```bash
   cd frontend
   ```
3. 安装本地依赖（仅首次需要）：
   ```bash
   npm install
   ```
4. 启动 Electron 客户端：
   ```bash
   npm run electron:start
   ```
   *注意：Electron 客户端作为一个“壳”，会加载 Docker 中运行的 Web 页面 (http://localhost:3700)。*

## 🔗 服务地址 (Services)
- Frontend: http://localhost:3700
- Backend Health Check: http://localhost:8700/health
- Database: localhost:33700 (user: user / pass: password)

## 🧪 测试账号
- 本系统设计为局域网工具，当前版本无登录限制，打开页面即可使用。
- 初始化演示数据：已包含“上海科技发展有限公司”等演示单据。

---

## 🐳 Docker 镜像源配置 (Docker Registry Configuration)

### 推荐配置（基于实际项目验证）

#### 1. Docker 镜像源
**使用官方 Docker Hub 镜像**（已验证稳定可用）

```yaml
# docker-compose.yml 示例
services:
  db:
    image: mysql:8.0                    # MySQL 数据库
  
  backend:
    build: ./backend
    # Dockerfile 中使用：
    # - Node.js: node:20-alpine
  
  frontend:
    build: ./frontend
    # Dockerfile 中使用：
    # - node:20-alpine (构建)
    # - nginx:alpine (运行)
```

#### 2. npm 依赖源
**使用淘宝镜像**（国内访问快）

在 `Dockerfile` 中添加：
```dockerfile
RUN npm config set registry https://registry.npmmirror.com
```

#### 3. 前端构建加速规范 (Fast Build with npm ci)

为了极致的构建速度和依赖一致性，**必须**遵循以下流程：

1.  **本地预处理**: 在提交代码前，**必须**在本地运行一次 `npm install`（或 `yarn install`），确保 `package-lock.json`（或 `yarn.lock`）文件存在且是最新的。
2.  **锁文件提交**: **绝对严禁**在 `.gitignore` 中忽略锁文件。必须将锁文件提交至仓库，这是容器内高效构建的前提。
3.  **容器内安装**: 在 `Dockerfile` 中，必须使用 `npm ci` 代替 `npm install`。
    -   **优势**: `npm ci` 比 `npm install` 快 2-3 倍，且会根据锁文件进行 100% 确定性的安装，避免“本地能跑，容器报错”的灵异问题。
    -   **注意**: `npm ci` 要求工作目录必须存在 `package-lock.json`，否则会报错。

---

### 常用镜像推荐

| 技术栈 | 推荐镜像 | 说明 |
| :--- | :--- | :--- |
| MySQL | `mysql:8.0` | 数据库 |
| Node.js | `node:20-slim` | 前端/后端构建 |
| Nginx | `nginx:alpine` | 前端生产环境 |

### 常见问题

**Q: Docker端口冲突问题？**
A: 本项目端口已配置为：前端 3700，后端 8700，数据库 33700。
