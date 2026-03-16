# TaskFlow — Full Stack Task Management App

A production-ready Task Management Application built with **Node.js/Express** backend and **Next.js** frontend.

---

## 🏗️ Architecture Overview

```
taskapp/
├── backend/                  # Express REST API
│   └── src/
│       ├── config/           # Database connection
│       ├── controllers/      # Route handlers (auth, tasks)
│       ├── middleware/        # Auth guard, validation, error handler
│       ├── models/           # Mongoose schemas (User, Task)
│       ├── routes/           # Express routers
│       └── utils/            # JWT helpers, AES encryption
└── frontend/                 # Next.js 14 App Router
    └── src/
        ├── app/              # Pages (login, register, dashboard)
        ├── components/       # Reusable UI (TaskCard, TaskModal, StatsBar)
        ├── hooks/            # API call functions (auth, tasks)
        ├── lib/              # Axios client
        ├── store/            # Zustand auth store
        └── types/            # TypeScript interfaces
```

---

## ⚙️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Backend    | Node.js, Express.js                 |
| Frontend   | Next.js 14, React, TypeScript       |
| Database   | MongoDB + Mongoose                  |
| Auth       | JWT in HTTP-only cookies            |
| Styling    | Tailwind CSS                        |
| State      | Zustand                             |
| Validation | express-validator + react-hook-form |
| Security   | Helmet, bcryptjs, crypto-js (AES)   |

---

## 🚀 Local Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd taskapp

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Configure Environment Variables

**Backend** — copy and fill in `/backend/.env.example`:
```bash
cp backend/.env.example backend/.env
```

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/taskapp
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
AES_SECRET_KEY=your_32_char_aes_secret_key_here!
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**Frontend** — copy and fill in `/frontend/.env.example`:
```bash
cp frontend/.env.example frontend/.env.local
```

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 3. Run Development Servers

Open **two terminals**:

```bash
# Terminal 1 — Backend (runs on http://localhost:5000)
cd backend && npm run dev

# Terminal 2 — Frontend (runs on http://localhost:3000)
cd frontend && npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Security Implementation

| Feature | Implementation |
|---|---|
| Password hashing | bcryptjs with salt rounds = 12 |
| Authentication | JWT stored in **HTTP-only** cookies (no JS access) |
| Cookie flags | `HttpOnly`, `Secure` (prod), `SameSite=strict` |
| Payload encryption | AES-256 via crypto-js for sensitive fields |
| Input sanitization | express-validator `.escape()` on all text fields |
| Rate limiting | 100 req/15min global; 20 req/15min on auth routes |
| Security headers | Helmet.js (X-Frame-Options, HSTS, CSP, etc.) |
| Authorization | Every task query is scoped to `req.user._id` |

---

## 📡 API Documentation

**Base URL:** `http://localhost:5000/api`

All protected routes require a valid JWT cookie (set automatically on login).

---

### Auth Endpoints

#### POST `/auth/register`
Register a new user.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123"
}
```
**Response (201):**
```json
{
  "success": true,
  "message": "Registration successful",
  "user": { "id": "abc123", "name": "John Doe", "email": "john@example.com" }
}
```

---

#### POST `/auth/login`
Login with email and password.

**Request:**
```json
{ "email": "john@example.com", "password": "Password123" }
```
**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "user": { "id": "abc123", "name": "John Doe", "email": "john@example.com" }
}
```

---

#### POST `/auth/logout` 🔒
Clears the auth cookie.

**Response (200):**
```json
{ "success": true, "message": "Logged out successfully." }
```

---

#### GET `/auth/me` 🔒
Get currently authenticated user.

**Response (200):**
```json
{
  "success": true,
  "user": { "id": "abc123", "name": "John Doe", "email": "john@example.com" }
}
```

---

### Task Endpoints (all protected 🔒)

#### GET `/tasks`
Get paginated task list with optional filters.

**Query Params:**
| Param | Type | Default | Description |
|---|---|---|---|
| `page` | number | 1 | Page number |
| `limit` | number | 10 | Items per page (max 50) |
| `status` | string | — | Filter: `todo`, `in-progress`, `completed` |
| `search` | string | — | Search by title (case-insensitive) |
| `sortBy` | string | `createdAt` | Sort field |
| `order` | string | `desc` | `asc` or `desc` |

**Example:** `GET /tasks?page=1&limit=9&status=todo&search=bug`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "_id": "665f...",
        "title": "Fix login bug",
        "description": "Users can't log in on mobile",
        "status": "todo",
        "user": "abc123",
        "createdAt": "2025-01-15T10:30:00Z",
        "updatedAt": "2025-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalCount": 25,
      "limit": 9,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

---

#### POST `/tasks`
Create a new task.

**Request:**
```json
{
  "title": "Fix login bug",
  "description": "Users can't log in on mobile Safari",
  "status": "todo"
}
```
**Response (201):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": { "_id": "665f...", "title": "Fix login bug", "status": "todo", ... }
}
```

---

#### GET `/tasks/:id`
Get a single task by ID.

**Response (200):**
```json
{ "success": true, "data": { "_id": "665f...", "title": "...", ... } }
```

---

#### PUT `/tasks/:id`
Update a task (partial update supported).

**Request:**
```json
{ "status": "completed" }
```
**Response (200):**
```json
{ "success": true, "message": "Task updated successfully", "data": { ... } }
```

---

#### DELETE `/tasks/:id`
Delete a task.

**Response (200):**
```json
{ "success": true, "message": "Task deleted successfully." }
```

---

#### GET `/tasks/stats`
Get task counts grouped by status.

**Response (200):**
```json
{
  "success": true,
  "data": { "todo": 5, "in-progress": 3, "completed": 12, "total": 20 }
}
```

---

### Error Response Format

All errors follow this structure:
```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": [{ "field": "email", "message": "Invalid email format" }]
}
```

| Status Code | Meaning |
|---|---|
| 400 | Validation error / bad request |
| 401 | Unauthenticated |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict (e.g. email already exists) |
| 429 | Rate limit exceeded |
| 500 | Internal server error |

---

## ☁️ Deployment Guide

### Deploy Backend to Render

1. Push code to GitHub
2. Create new **Web Service** on [render.com](https://render.com)
3. Set **Root Directory** to `backend`
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `node src/index.js`
6. Add Environment Variables from `.env.example`
7. Set `NODE_ENV=production`

### Deploy Frontend to Vercel

1. Create new project on [vercel.com](https://vercel.com)
2. Set **Root Directory** to `frontend`
3. Add Environment Variable: `NEXT_PUBLIC_API_URL=https://your-render-url.onrender.com`
4. Deploy

### MongoDB Atlas (Free Tier)
1. Create cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Whitelist all IPs (`0.0.0.0/0`) for Render
3. Copy connection string to `MONGODB_URI` in Render env vars

---

## 📊 Database Schema

### User
```
_id, name, email (unique), password (hashed), createdAt, updatedAt
```

### Task
```
_id, title, description, status (enum), user (ref: User), createdAt, updatedAt
```
Indexes: `{ user, createdAt }`, `{ user, status }`, `{ user, title: text }`
