# SecureCTF 系统架构设计

## 1 系统概述

SecureCTF 是一个轻量级 CTF（Capture The Flag）竞赛平台后端系统。

系统主要提供以下能力：

- 用户注册与登录
- 题目管理
- Flag 提交判题
- 排行榜系统
- 管理员后台管理

系统采用 RESTful API 设计，并支持 Docker 部署。

---

# 2 技术架构

## 后端

- Go
- Gin Web Framework
- GORM ORM

## 数据库

- MySQL

## 身份认证

- JWT Token

## 部署

- Docker
- Docker Compose
- Nginx 反向代理

---

# 3 系统整体架构

```
用户浏览器
│
▼
Nginx
│
▼
Gin API
│
▼
JWT Middleware
│
▼
Handler
│
▼
GORM
│
▼
MySQL
```

系统通过 Nginx 进行反向代理，将 HTTP 请求转发至后端 API 服务。  
后端使用 Gin 处理请求，通过 GORM 与 MySQL 数据库交互。

---

# 4 系统模块设计

系统分为以下核心模块。

## 4.1 用户模块

负责：

- 用户注册
- 用户登录
- JWT 认证
- 获取用户信息

相关 API：

```
POST /api/register
POST /api/login
GET /api/me
```

---

## 4.2 验证码模块

负责：

- 邮箱验证码发送
- 验证码校验

用于用户注册过程中的身份验证。

---

## 4.3 题目模块

负责：

- 题目管理
- 题目列表展示
- 题目详情

相关 API：

```
GET /api/challenges
GET /api/challenges/:id
```

管理员接口：

```
POST /api/admin/challenges
PUT /api/admin/challenges/:id
DELETE /api/admin/challenges/:id
```

---

## 4.4 Flag 提交模块

负责：

- Flag 提交
- 判题逻辑
- 提交记录

相关 API：

```
POST /api/submit
```

---

## 4.5 排行榜模块

负责：

- 统计用户积分
- 生成排行榜

相关 API：

```
GET /api/rankings
```

---

# 5 项目代码结构

后端代码结构如下：

```
backend
├── main.go
├── config
│ └── db.go
├── model
│ ├── user.go
│ ├── challenge.go
│ └── submission.go
├── handler
│ ├── auth.go
│ ├── challenge.go
│ └── submission.go
├── middleware
│ └── jwt.go
└── router
└── router.go
```

模块说明：

| 目录       | 作用                     |
| ---------- | ------------------------ |
| config     | 系统配置，例如数据库连接 |
| model      | 数据模型定义             |
| handler    | HTTP 请求处理逻辑        |
| middleware | 中间件，例如 JWT 认证    |
| router     | 路由注册                 |

---

# 6 API 请求流程

用户请求处理流程：

```
用户请求
│
▼
Nginx 反向代理
│
▼
Gin Router
│
▼
JWT Middleware
│
▼
Handler 处理请求
│
▼
数据库操作
│
▼
返回响应
```

---

# 7 部署架构

SecureCTF 使用 Docker 进行部署。

系统部署架构如下：

```
Internet
│
▼
Nginx Container
│
▼
Backend Container (Gin)
│
▼
MySQL Container
```

Docker Compose 用于统一管理所有容器。

---

# 8 安全设计

系统采用以下安全策略：

- 用户密码使用 bcrypt 加密
- API 使用 JWT 认证
- 所有敏感接口需要 Token
- 记录 Flag 提交日志
- 防止重复提交 Flag 获得积分

---

# 9 可扩展设计

系统未来可以扩展以下功能：

- Docker 靶机环境
- 组队赛模式
- 动态 Flag
- WebSocket 实时排行榜
- 多比赛支持













