# SecureCTF V1 开发路线图

## 1. 开发目标

SecureCTF V1 的目标是实现一个最小可运行的 CTF 平台后端，支持：

- 用户注册登录
- JWT 认证
- 邮箱验证码
- 题目管理
- Flag 提交
- 排行榜
- 管理员基础功能

---

# 2. 当前已完成

## 基础环境
- [x] 腾讯云服务器部署
- [x] Docker 安装
- [x] Docker Compose 编排
- [x] MySQL 容器运行
- [x] Nginx 反向代理
- [x] Go 后端服务运行
- [x] 本地开发 + rsync 同步工作流

## 用户认证
- [x] 用户注册
- [x] 用户登录
- [x] bcrypt 密码加密
- [x] JWT 签发
- [x] JWT 中间件
- [x] `/api/me` 受保护接口

## 工程结构
- [x] config / model / handler / router / middleware 拆分
- [x] PRD.md
- [x] api.md
- [x] architecture.md
- [x] er-diagram.md

---

# 3. V1 待开发任务

## Phase 1：邮箱验证码模块
目标：完成注册验证码验证

### Task 1.1 数据表设计
- [ ] 创建 `email_codes` 表
- [ ] 字段：
  - id
  - email
  - code
  - expire_at
  - last_sent_at
  - used

### Task 1.2 模型与迁移
- [ ] 新建 `model/email_code.go`
- [ ] 更新 `config/db.go` 自动迁移

### Task 1.3 发送验证码接口
- [ ] `POST /api/email/send-code`
- [ ] 校验 60 秒发送间隔
- [ ] 生成 6 位验证码
- [ ] 设置 10 分钟有效期
- [ ] 保存数据库

### Task 1.4 注册接口联动验证码
- [ ] 修改 `/api/register`
- [ ] 增加 email 和 code 字段
- [ ] 校验验证码是否存在、是否过期、是否已使用
- [ ] 注册成功后将验证码标记为 used

### Task 1.5 邮件发送
- [ ] 先做“伪发送”版本（日志打印验证码）
- [ ] 后续接入真实 SMTP

---

## Phase 2：比赛模块
目标：支持单场比赛配置

### Task 2.1 数据表设计
- [ ] 创建 `contests` 表
- [ ] 字段：
  - id
  - title
  - description
  - start_time
  - end_time
  - rank_visible
  - status

### Task 2.2 模型与迁移
- [ ] 新建 `model/contest.go`
- [ ] 更新自动迁移

### Task 2.3 比赛接口
- [ ] `GET /api/contest`
- [ ] `POST /api/admin/contest`

### Task 2.4 比赛状态控制
- [ ] 比赛未开始不能提交
- [ ] 比赛结束后不能提交
- [ ] 排行榜是否公开由 admin 控制

---

## Phase 3：题目模块
目标：支持题目列表、详情、管理员管理

### Task 3.1 数据表设计
- [ ] 创建 `challenges` 表
- [ ] 字段：
  - id
  - contest_id
  - title
  - description
  - category
  - hint
  - attachment_url
  - flag_hash
  - score
  - created_at

### Task 3.2 模型与迁移
- [ ] 新建 `model/challenge.go`
- [ ] 更新自动迁移

### Task 3.3 用户接口
- [ ] `GET /api/challenges`
- [ ] `GET /api/challenges/:id`

### Task 3.4 管理员接口
- [ ] `POST /api/admin/challenges`
- [ ] `PUT /api/admin/challenges/:id`
- [ ] `DELETE /api/admin/challenges/:id`

### Task 3.5 附件与提示
- [ ] 每题支持一个 hint
- [ ] 每题支持一个附件路径字段
- [ ] 先不做复杂文件管理，先保存文件路径

---

## Phase 4：Flag 提交模块
目标：支持提交、判题、积分

### Task 4.1 数据表设计
- [ ] 创建 `submissions` 表
- [ ] 字段：
  - id
  - user_id
  - challenge_id
  - submitted_flag
  - is_correct
  - score_awarded
  - created_at
  - ip

### Task 4.2 模型与迁移
- [ ] 新建 `model/submission.go`
- [ ] 更新自动迁移

### Task 4.3 提交接口
- [ ] `POST /api/submit`
- [ ] 校验 JWT
- [ ] 校验比赛状态
- [ ] 校验题目存在性
- [ ] 校验 flag 是否正确
- [ ] 记录提交日志

### Task 4.4 判题逻辑
- [ ] 正确 flag 才加分
- [ ] 重复正确提交不重复加分
- [ ] 错误提交只记录，不加分

### Task 4.5 分值逻辑
- [ ] V1 先实现静态分值
- [ ] 动态分值留到 V1.1 或 V2

---

## Phase 5：排行榜模块
目标：支持积分排行展示

### Task 5.1 排行榜接口
- [ ] `GET /api/rankings`

### Task 5.2 排序逻辑
- [ ] 按 score 降序
- [ ] 支持 solved_count 展示

### Task 5.3 显示控制
- [ ] 比赛配置 rank_visible = false 时隐藏排行榜

---

## Phase 6：管理员基础功能
目标：提供最小后台能力

### Task 6.1 用户管理
- [ ] 查看用户列表
- [ ] 查看用户分数
- [ ] 手动调整用户分数

### Task 6.2 提交记录
- [ ] 查看所有提交记录
- [ ] 按用户/题目筛选

### Task 6.3 权限控制
- [ ] admin 角色接口鉴权
- [ ] 普通用户不能访问 admin 接口

---

# 4. 推荐开发顺序

建议按下面顺序推进：

1. 邮箱验证码模块
2. 比赛模块
3. 题目模块
4. Flag 提交模块
5. 排行榜模块
6. 管理员基础功能

---

# 5. 每个阶段的完成标准

## 阶段完成标准示例

### 邮箱验证码模块完成标准
- 可以请求验证码
- 60 秒内重复发送会失败
- 10 分钟后验证码失效
- 注册时必须提供正确验证码

### 题目模块完成标准
- 普通用户可查看题目列表
- 管理员可新增、修改、删除题目

### 提交模块完成标准
- 用户可提交 flag
- 正确 flag 加分
- 重复提交不重复加分
- 提交记录可追踪

---

# 6. V1 版本冻结范围

V1 只做以下能力：

- 用户注册登录
- 邮箱验证码
- 单场比赛
- 题目管理
- 静态分值
- Flag 提交
- 排行榜
- 管理员基础接口

V1 不做：

- Docker 靶机
- 组队赛
- 动态 Flag
- WebSocket 实时榜单
- 多比赛系统

---

# 7. V2 规划

V2 可以增加：

- 组队赛
- Docker 靶机
- 动态 Flag
- WebSocket 实时排行榜
- 多比赛系统
- 更复杂的题目附件管理

# 7. V3 规划
SecureCTF V3
等待ing