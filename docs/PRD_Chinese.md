# SecureCTF 平台 PRD（V1）

## 1 产品背景

SecureCTF 是一个轻量级 CTF（Capture The Flag）竞赛平台后端系统。

该系统主要用于：

- 网络安全课程教学
- 小规模网络安全竞赛
- 网络安全训练平台

目前许多 CTF 平台系统较为复杂，部署成本较高。  
SecureCTF 的目标是构建一个 **轻量级、易部署、易扩展的 CTF 平台后端系统**。

平台支持以下核心功能：

- 用户注册与登录
- 比赛题目管理
- Flag 提交与判题
- 排行榜展示
- 管理员后台管理

系统主要技术栈：

- Go + Gin
- MySQL
- GORM
- JWT 身份认证
- Docker + Docker Compose
- Nginx

目标是实现一个 **可部署、可扩展、适合教学与比赛使用的 CTF 平台后端系统**。

---

# 2 产品目标

SecureCTF V1 的目标是实现一个 **最小可运行 CTF 平台（MVP）**。

系统需要支持完整比赛流程：

用户注册 → 登录 → 查看题目 → 提交 Flag → 获得积分 → 查看排行榜。

V1 版本重点实现：

- 用户认证系统
- 题目管理系统
- Flag 判题系统
- 排行榜系统

V1 不包含以下复杂功能：

- Docker 靶机环境
- 组队赛
- 动态 Flag
- WebSocket 实时排行榜

这些功能将在 V2 版本实现。

---

# 3 用户角色

系统包含两类用户角色。

## 3.1 普通用户（Player）

普通用户为参赛者，可以：

- 注册账号
- 登录系统
- 查看比赛题目
- 提交 Flag
- 查看排行榜

---

## 3.2 管理员（Admin）

管理员负责管理比赛，可以：

- 创建比赛
- 发布题目
- 查看用户列表
- 查看提交记录
- 调整用户分数
- 控制排行榜是否公开

---

# 4 用户功能

## 用户注册

作为一个新用户，我希望可以通过邮箱验证码注册账号，以便参与比赛。

---

## 用户登录

作为一个注册用户，我希望可以登录系统并获得身份认证，以便访问受保护接口。

---

## 查看题目

作为一个参赛者，我希望可以查看比赛题目列表，以便选择要解决的题目。

---

## 提交 Flag

作为一个参赛者，我希望可以提交 Flag 并获得判题结果，以确认是否解出题目。

---

## 查看排行榜

作为一个参赛者，我希望可以查看排行榜，以了解当前比赛排名情况。

---

## 管理员管理题目

作为管理员，我希望可以创建和管理题目，以便组织 CTF 比赛。

---

# 5 核心功能

## 5.1 用户模块

功能：

- 用户注册
- 邮箱验证码注册
- 用户登录
- JWT 身份认证
- 查看当前用户信息

接口：

POST /api/register  
POST /api/login  
GET /api/me

---

## 5.2 邮箱验证码模块

规则：

- 验证码发送间隔：60 秒
- 验证码有效期：10 分钟

接口：

POST /api/email/send-code  
POST /api/email/verify-code

---

## 5.3 比赛模块

V1 支持 **单场比赛**。

比赛信息包括：

- 比赛名称
- 比赛开始时间
- 比赛结束时间
- 排行榜是否公开

接口：

GET /api/contest

管理员接口：

POST /api/admin/contest

---

## 5.4 题目模块

题目字段包括：

- title（题目名称）
- description（题目描述）
- category（题目分类）
- hint（提示）
- attachment（附件）
- flag_hash（Flag 哈希）
- score（分值）

接口：

GET /api/challenges  
GET /api/challenges/:id

管理员接口：

POST /api/admin/challenges  
PUT /api/admin/challenges/:id  
DELETE /api/admin/challenges/:id

---

## 5.5 Flag 提交模块

用户可以提交 Flag 进行判题。

规则：

- 每次提交都会记录日志
- 正确 Flag 才会增加分数
- 重复正确提交不会重复加分

接口：

POST /api/submit

---

## 5.6 排行榜模块

排行榜根据用户分数排序。

接口：

GET /api/rankings

排行榜字段：

- username
- score
- solved_count

---

# 6 MVP 范围

SecureCTF V1 最小可运行版本包含：

- 用户注册登录
- JWT 身份认证
- 邮箱验证码
- 题目浏览
- Flag 提交
- 判题逻辑
- 用户积分系统
- 排行榜系统
- 管理员题目管理

不包含：

- Docker 靶机
- 组队赛
- 动态 Flag
- 多比赛支持

---

# 7 数据模型

V1 版本数据库包含以下表。

## users

id  
username  
email  
password_hash  
role  
score  
created_at

---

## email_codes

id  
email  
code  
expire_at  
last_sent_at  
used

---

## contests

id  
title  
description  
start_time  
end_time  
rank_visible  
status

---

## challenges

id  
contest_id  
title  
description  
category  
hint  
attachment_url  
flag_hash  
score  
created_at

---

## submissions

id  
user_id  
challenge_id  
submitted_flag  
is_correct  
score_awarded  
created_at  
ip

---

# 8 系统流程

## 用户注册流程

用户 → 请求验证码  
系统 → 发送验证码邮件  
系统 → 保存验证码记录  

用户 → 提交注册信息 + 验证码  
系统 → 校验验证码  
系统 → 创建用户账号

---

## 用户登录流程

用户 → POST /login  
系统 → 查询用户  
系统 → 校验密码  
系统 → 生成 JWT Token

---

## Flag 提交流程

用户 → 提交 Flag  
系统 → 查询题目  
系统 → 校验 Flag  
系统 → 记录提交记录  
系统 → 更新用户积分

---

# 9 非功能需求

## 安全性

- 用户密码使用 bcrypt 加密
- API 使用 JWT 认证
- 防止重复提交 Flag

---

## 性能

系统需要支持至少 **200 名用户同时访问**。

---

## 可部署性

系统需要支持 **Docker 一键部署**。

---

## 可扩展性

系统架构需要支持未来扩展：

- Docker 靶机
- 组队赛
- 动态 Flag
- 多比赛支持

---

# 10 开发规划

## Phase 1

- 用户系统
- JWT 认证
- 注册登录

---

## Phase 2

- 题目模块
- Flag 提交模块

---

## Phase 3

- 排行榜
- 管理员管理功能

---

# 11 V2 规划

未来版本可能增加：

- 组队赛
- Docker 靶机环境
- 动态 Flag
- WebSocket 实时排行榜
- 多比赛支持

---

# 12 功能优先级

| 功能 | 优先级 | 说明 |
|-----|------|------|
| 用户注册 | 高 | 用户需要注册账号 |
| 用户登录 | 高 | 所有接口需要认证 |
| JWT认证 | 高 | API安全访问 |
| 题目列表 | 高 | 用户浏览题目 |
| Flag提交 | 高 | CTF核心功能 |
| 排行榜 | 高 | 排名展示 |
| 邮箱验证码 | 中 | 增强账号安全 |
| 题目管理 | 中 | 管理员管理题目 |
| 比赛配置 | 中 | 设置比赛信息 |
| 提交记录查看 | 低 | 管理员查看提交 |

---

# 13 成功指标

系统成功的衡量指标：

## 功能

- 用户可以成功注册和登录
- 用户可以浏览题目
- 用户可以提交 Flag
- 积分计算正确
- 排行榜正确显示

---

## 性能

- 支持 200 名用户同时访问
- API 平均响应时间 < 200ms

---

## 部署

- 系统支持 Docker Compose 一键部署
- 系统可以成功启动

---

# 14 风险分析

## 安全风险

- 密码泄露
- JWT Token 泄露
- Flag 暴力提交

解决方案：

- 使用 bcrypt 加密密码
- 使用 JWT 鉴权
- 记录提交日志

---

## 性能风险

比赛期间提交频繁可能导致数据库压力。

解决方案：

- 优化数据库查询
- 减少无效写入

---

## 范围风险

功能过多可能导致开发周期过长。

解决方案：

- 优先实现 MVP
- 复杂功能放到 V2

---

# 15 未来扩展

SecureCTF V2 可能增加：

- 组队赛
- Docker 靶机
- 动态 Flag
- WebSocket 实时排行榜
- 多比赛系统