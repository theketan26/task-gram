# Task-Gram — Application Description

## Overview

Task-Gram is a full-stack task management web application. Users can register, log in, and manage personal tasks with statuses, priorities, and due dates through a clean, animated dashboard UI.

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | Next.js 15 (React 19), TypeScript, Tailwind CSS |
| Backend    | Express.js 5, TypeScript, Node.js               |
| Database   | PostgreSQL (Neon), Prisma ORM                   |
| Auth       | JWT (access + refresh tokens), bcryptjs         |
| Deployment | Vercel (serverless)                             |

---

## Features

- **Authentication** — Register, login, logout with secure JWT flow. Access token (15 min) stored in a JS-readable cookie; refresh token (7 days) in an HttpOnly cookie. Auto-refresh on 401 responses.
- **Task CRUD** — Create, read, update, delete tasks with title, description, priority, status, and due date.
- **Task Filtering** — Paginated task list with search, filter by status/priority, and toggle completion.
- **Dashboard** — Stats grid showing task counts by status, with animated transitions via Framer Motion.
- **Form Validation** — React Hook Form + Zod on the frontend; Zod schemas on the backend.

---

## API Endpoints

**Auth**
- `POST /auth/register` — Create account
- `POST /auth/login` — Login, receive tokens
- `POST /auth/refresh` — Refresh access token
- `POST /auth/logout` — Logout, clear cookie

**Tasks** *(JWT required)*
- `GET /tasks` — List tasks (paginated, filterable)
- `GET /tasks/:id` — Get task
- `POST /tasks` — Create task
- `PATCH /tasks/:id` — Update task
- `PATCH /tasks/:id/toggle` — Toggle status
- `DELETE /tasks/:id` — Delete task

---

## Data Models

**User** — `id`, `email`, `username`, `passwordHash`, timestamps

**Task** — `id`, `title`, `description`, `status` (TODO / IN_PROGRESS / DONE), `priority` (LOW / MEDIUM / HIGH), `dueDate`, `userId`, timestamps

---

## Project Structure

```
task-gram/
├── frontend/       # Next.js app (pages, components, hooks, lib)
└── backend/        # Express API (routes, controllers, middleware, prisma)
```
