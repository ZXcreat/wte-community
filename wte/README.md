# WTE 社区平台

一个基于 **Go + React** 构建的创作者/开发者社区平台，支持话题讨论、帖子发布、评论互动等核心功能。

## 技术栈

| 层级  | 技术                               |
| --- | -------------------------------- |
| 前端  | React 19 + Vite + Tailwind CSS 4 |
| 后端  | Go 1.21 + Gin 框架                 |
| 数据库 | SQLite + GORM                    |
| 认证  | JWT (JSON Web Token)             |

## 功能特性

### 用户系统

- JWT 登录/注册认证
- 个人资料管理（昵称、简介、头像）
- 系统内置头像库选择
- 密码修改功能

### 内容管理

- 话题创建与浏览
- 帖子发布（支持 Markdown）
- 评论与回复功能
- 全局搜索

### 交互体验

- 浅色/深色主题切换
- 响应式布局设计
- 未登录功能拦截与引导

## 项目结构

```
wte/
├── client/                 # 前端项目
│   ├── src/
│   │   ├── api/           # API 接口封装
│   │   ├── components/    # 公共组件
│   │   ├── contexts/      # React Context（认证、主题、国际化）
│   │   ├── pages/         # 页面组件
│   │   └── utils/         # 工具函数
│   └── package.json
│
└── server/                 # 后端项目
    ├── config/            # 数据库配置
    ├── handlers/          # 请求处理器
    ├── middleware/        # 中间件（JWT、CORS）
    ├── models/            # 数据模型
    ├── seed/              # 测试数据
    └── utils/             # 工具函数
```

## 快速开始

### 环境要求

- Go 1.21+
- Node.js 18+

### 1. 启动后端服务

```bash
cd server
go mod tidy
go run main.go
```

后端服务将在 `http://localhost:8080` 启动

### 2. 启动前端开发服务器

```bash
cd client
npm install
npm run dev
```

前端开发服务器将在 `http://localhost:3000` 启动

### 3. 访问应用

打开浏览器访问 <http://localhost:3000>

## 核心页面

| 页面   | 路径                               | 说明        |
| ---- | -------------------------------- | --------- |
| 首页   | `/`                              | 浏览话题和热门帖子 |
| 登录   | `/login`                         | 用户登录      |
| 注册   | `/register`                      | 用户注册      |
| 个人中心 | `/profile`                       | 资料编辑、主题切换 |
| 话题详情 | `/topics/:topicId`               | 话题下的帖子列表  |
| 新建帖子 | `/topics/:topicId/posts/new`     | 发布新帖子     |
| 帖子详情 | `/topics/:topicId/posts/:postId` | 帖子内容与评论   |

## API 接口

### 公开接口

| 接口     | 方法   | 路径                        |
| ------ | ---- | ------------------------- |
| 用户注册   | POST | `/api/register`           |
| 用户登录   | POST | `/api/login`              |
| 获取话题列表 | GET  | `/api/topics`             |
| 获取话题详情 | GET  | `/api/topics/:id`         |
| 获取帖子列表 | GET  | `/api/topics/:id/posts`   |
| 获取帖子详情 | GET  | `/api/posts/:id`          |
| 获取评论   | GET  | `/api/posts/:id/comments` |
| 获取头像列表 | GET  | `/api/avatar/list`        |
| 搜索     | GET  | `/api/search`             |

### 需认证接口

| 接口     | 方法     | 路径                       |
| ------ | ------ | ------------------------ |
| 获取个人信息 | GET    | `/api/user/info`         |
| 修改个人资料 | PUT    | `/api/user/profile`      |
| 修改密码   | PUT    | `/api/user/password`     |
| 更换头像   | PUT    | `/api/user/avatar`       |
| 创建话题   | POST   | `/api/topics`            |
| 删除话题   | DELETE | `/api/topics/:id`        |
| 创建帖子   | POST   | `/api/topics/:id/posts`  |
| 更新帖子   | PUT    | `/api/posts/:id`         |
| 删除帖子   | DELETE | `/api/posts/:id`         |
| 发表评论   | POST   | `/api/posts/:id/comment` |
| 删除评论   | DELETE | `/api/comments/:id`      |

## 权限说明

- **游客（未登录）**：可浏览话题、帖子、评论，使用搜索功能
- **登录用户**：可创建话题、发布帖子、发表评论、管理个人资料

## 开发说明

### 前端开发

```bash
cd client
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
npm run lint     # 运行 ESLint 检查
```

### 后端开发

```bash
cd server
go run main.go           # 启动服务
go build -o wte-server   # 编译可执行文件
```

## 数据库

项目使用 SQLite 数据库，数据库文件位于 `server/wte.db`。首次启动会自动创建表结构并初始化默认数据。

#

