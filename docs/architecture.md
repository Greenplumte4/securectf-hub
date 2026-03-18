# SecureCTF 系统架构设计

## 1 系统概述

SecureCTF 是一个轻量级 CTF 比赛平台后端系统。

系统主要提供以下能力：

- 用户注册登录
- 题目管理
- Flag 提交判题
- 排行榜系统
- 管理员后台管理

系统采用 REST API 设计，并支持 Docker 部署。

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

```mermaid
graph TD

User[用户浏览器] --> Internet[Internet]
Internet --> Nginx[Nginx 反向代理]
Nginx --> Backend[SecureCTF Backend API]
Backend --> MySQL[(MySQL 数据库)]
```

------

# 4 Backend 内部架构

这一张展示 Gin API 内部模块结构。

```mermaid
graph TD

Router[Router] --> JWT[JWT Middleware]

JWT --> AuthHandler[Auth Handler]
JWT --> ChallengeHandler[Challenge Handler]
JWT --> SubmissionHandler[Submission Handler]

AuthHandler --> GORM
ChallengeHandler --> GORM
SubmissionHandler --> GORM

GORM --> MySQL[(MySQL)]
```

------

# 5 Docker 部署架构

这一张展示容器部署结构。

```mermaid
graph TD

User --> Internet
Internet --> NginxContainer[Nginx Container]
NginxContainer --> BackendContainer[Backend Container]
BackendContainer --> MySQLContainer[(MySQL Container)]
```
