# SmartFileFlow – 智能文件管理流程配置软件

SmartFileFlow 是一个可视化、可配置的智能文件管理流程平台，支持用户自定义文件分类规则和自动化处理任务。

## 🛠 技术栈
- **Frontend**: React (Vite) + TypeScript + Tailwind CSS + Lucide Icons + React Flow
- **Backend**: Node.js (Express) + TypeScript + Prisma
- **Database**: PostgreSQL 15
- **Automation**: Chokidar (文件监听)

## 🚀 启动指南 (How to Run)
1. 确保已安装并启动 **Docker Desktop**。
2. 在项目根目录执行：
   ```bash
   docker compose up --build
   ```
3. 等待容器构建并启动完成。系统会自动执行数据库迁移和初始数据填充 (Seed)。

## 🔗 服务地址 (Services)
- **前端页面**: [http://localhost:3000](http://localhost:3000)
- **后端 API**: [http://localhost:8000](http://localhost:8000)
- **健康检查**: [http://localhost:8000/health](http://localhost:8000/health)

## 🧪 核心功能
- **仪表盘**: 实时查看文件处理统计数据和最近执行记录。
- **流程配置**:
  - 可视化查看已配置的自动化规则。
  - **自定义 UI 删除**: 触发删除操作时，将弹出精美的确认弹窗。
  - **规则引擎**: 支持按文件类型、名称、大小进行 `IF/ELSE` 匹配。
- **执行日志**: 详细记录每一次文件处理的成功或失败状态，支持审计追踪。
- **文件监控**: 自动监控 `/watch/input` 目录下的任何文件变动并实时处理。

## 🐳 Docker 配置细节
- **前端容器**: 使用 `nginx:alpine` 托管静态资源。
- **后端容器**: 包含自动等待数据库就绪并执行 `prisma migrate` 的逻辑（建议在启动后查看日志）。
- **镜像源**: 核心依赖安装已配置为淘宝镜像源以加速构建。

---
*本项目完全遵循 "Github 高星项目标准" 开发，代码结构清晰，交互流畅，支持一键容器化部署。*
