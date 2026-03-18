# SecureCTF Platform PRD (V1)

## 1. Product Background

SecureCTF is a lightweight Capture The Flag (CTF) competition platform backend system.

The system is designed for:

- cybersecurity training
- small to medium CTF competitions
- educational security labs

Many existing CTF platforms are complex and difficult to deploy.  
SecureCTF aims to provide a **lightweight, easily deployable CTF backend system**.

The platform supports:

- user authentication
- challenge management
- flag submission and judging
- scoreboard ranking
- administrator management

Technology stack:

- Go + Gin
- MySQL
- GORM
- JWT Authentication
- Docker + Docker Compose
- Nginx

The goal is to build a **deployable and extensible CTF platform backend**.

---

# 2. Product Goals

SecureCTF V1 aims to implement a **Minimum Viable Product (MVP)** for a CTF competition platform.

The system should support the full basic competition workflow:

User registration → login → challenge browsing → flag submission → scoring → ranking.

Core capabilities of V1:

- user authentication system
- challenge management
- flag judging system
- scoreboard system

V1 intentionally excludes complex features such as:

- docker challenge environments
- team competitions
- dynamic flags
- websocket real-time scoreboards

These features will be implemented in future versions.

---

# 3. User Roles

The system contains two primary roles.

## 3.1 Player

Players are normal users participating in the competition.

Players can:

- register accounts
- log in
- view challenges
- submit flags
- view scoreboard rankings

---

## 3.2 Administrator

Administrators manage the competition.

Administrators can:

- create competitions
- publish challenges
- view user lists
- view submission records
- adjust user scores
- control scoreboard visibility

---

# 4. User Stories

## User Registration

As a new user, I want to register an account using email verification so that I can participate in the competition.

---

## User Login

As a registered user, I want to log into the system and obtain authentication credentials so that I can access protected APIs.

---

## Viewing Challenges

As a player, I want to view the challenge list so that I can choose which challenges to solve.

---

## Submitting Flags

As a player, I want to submit flags and receive judging results so that I know whether I solved the challenge correctly.

---

## Viewing Scoreboard

As a player, I want to view the scoreboard to understand my ranking in the competition.

---

## Managing Challenges

As an administrator, I want to create and manage challenges so that I can organize a CTF competition.

---

# 5. Core Features

## 5.1 User Module

Functions:

- user registration
- email verification
- user login
- JWT authentication
- retrieving current user info

API:

POST /api/register  
POST /api/login  
GET /api/me

---

## 5.2 Email Verification Module

Rules:

- verification code sending interval: 60 seconds
- verification code expiration: 10 minutes

API:

POST /api/email/send-code  
POST /api/email/verify-code

---

## 5.3 Contest Module

V1 supports a **single contest**.

Contest fields:

- title
- start_time
- end_time
- rank_visible

API:

GET /api/contest

Admin API:

POST /api/admin/contest

---

## 5.4 Challenge Module

Challenge fields:

- title
- description
- category
- hint
- attachment
- flag_hash
- score

API:

GET /api/challenges  
GET /api/challenges/:id

Admin API:

POST /api/admin/challenges  
PUT /api/admin/challenges/:id  
DELETE /api/admin/challenges/:id

---

## 5.5 Flag Submission

Players submit flags for judging.

Rules:

- every submission is recorded
- correct flags increase score
- duplicate correct submissions do not add score

API:

POST /api/submit

---

## 5.6 Scoreboard

Players are ranked by score.

API:

GET /api/rankings

Scoreboard fields:

- username
- score
- solved_count

---

# 6. MVP Scope

SecureCTF V1 MVP includes:

- user registration and login
- JWT authentication
- email verification
- challenge browsing
- flag submission
- judging logic
- user scoring system
- scoreboard
- admin challenge management

Excluded from MVP:

- docker challenge environments
- team competitions
- dynamic flags
- multi-contest support

---

# 7. Data Model

The following database tables are included in V1.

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

# 8. System Flow

## Registration Flow

User → request verification code  
API → send email code  
API → store code in database  

User → submit registration with code  
API → verify code  
API → create user account

---

## Login Flow

User → POST /login  
API → query user  
API → verify password  
API → generate JWT token

---

## Flag Submission Flow

User → submit flag  
API → query challenge  
API → verify flag  
API → record submission  
API → update user score

---

# 9. Non-Functional Requirements

## Security

- passwords stored using bcrypt
- JWT authentication required for protected APIs
- prevent repeated scoring submissions

---

## Performance

The system should support at least **200 concurrent users**.

---

## Deployment

The system must support **Docker deployment**.

---

## Extensibility

The architecture should support future expansion:

- docker challenge environments
- team competitions
- dynamic flags
- multi-contest support

---

# 10. Development Plan

## Phase 1

- user system
- JWT authentication
- registration and login

---

## Phase 2

- challenge module
- submission module

---

## Phase 3

- scoreboard
- admin management features

---

# 11. V2 Roadmap

Future versions may include:

- team competitions
- docker challenge environments
- dynamic flags
- websocket real-time scoreboard
- multiple contests

# 12 Feature Priority

The following table defines feature priorities for SecureCTF V1.

| Feature | Priority | Description |
|-------|-------|-------------|
| User Registration | High | Users must be able to register accounts |
| User Login | High | Authentication required for all protected APIs |
| JWT Authentication | High | Secure API access |
| Challenge List | High | Players need to browse challenges |
| Flag Submission | High | Core CTF functionality |
| Scoreboard | High | Ranking display |
| Email Verification | Medium | Improve account security |
| Admin Challenge Management | Medium | Allow admin to manage challenges |
| Contest Configuration | Medium | Configure contest time and visibility |
| Submission History | Low | Allow admin to inspect submissions |

# 13 Success Metrics

The success of SecureCTF V1 will be measured by the following metrics.

## System Functionality

- Users can successfully register and log in
- Users can browse challenges
- Users can submit flags
- Scores update correctly
- Scoreboard displays accurate rankings

## Performance

- The system should support at least 200 concurrent users
- API response time should be under 200ms in normal load

## Deployment

- The platform should be deployable with Docker Compose
- The entire system should start successfully with one command

# 14 Risk Analysis

Several potential risks exist during development.

## Security Risks

- Weak password storage
- JWT token leakage
- Flag brute-force submissions

Mitigation:

- Use bcrypt for password hashing
- Require JWT authentication
- Implement submission logging

---

## Performance Risks

Large competitions may generate high submission traffic.

Mitigation:

- Efficient database queries
- Avoid unnecessary database writes

---

## Feature Scope Risks

Too many features may delay project completion.

Mitigation:

- Focus on MVP functionality
- Delay complex features to V2

# 15 Future Extensions

SecureCTF V2 and later versions may include:

- team competitions
- docker challenge environments
- dynamic flag generation
- websocket real-time scoreboard
- multiple contest support
- challenge categories and tags