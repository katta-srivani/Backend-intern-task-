# Backend Intern Task

Scalable REST API with JWT authentication, role-based access control, task CRUD, Swagger documentation, and a simple React UI.

## Tech Stack

- Backend: Node.js, Express.js, MongoDB, Mongoose
- Auth: bcrypt password hashing, JWT access tokens
- Validation: Zod
- Security: Helmet, CORS allowlist, rate limiting, sanitized request input
- Documentation: Swagger UI at `/api-docs`
- Frontend: React + Vite

## Setup

```bash
npm install
cp .env.example server/.env
npm run dev:server
npm run dev:client
```

Server runs on `http://localhost:5000`.
Client runs on `http://localhost:5173`.

## Environment

Create `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/backend_intern_task
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:5173
ADMIN_REGISTRATION_KEY=change-this-admin-key
```

## API Documentation

After starting the server, open:

```text
http://localhost:5000/api-docs
```

Health check:

```text
GET /api/v1/health
```

## Main API Routes

Auth:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

Tasks:

- `GET /api/v1/tasks`
- `POST /api/v1/tasks`
- `GET /api/v1/tasks/:id`
- `PATCH /api/v1/tasks/:id`
- `DELETE /api/v1/tasks/:id`

Admin:

- `GET /api/v1/admin/users`

## Roles

- `user`: can manage only their own tasks.
- `admin`: can view all tasks, delete any task, and list users.

To create an admin user, send `role: "admin"` and the matching `adminKey` from `ADMIN_REGISTRATION_KEY` during registration.

## Scalability Note

The backend is organized by module boundaries: routes, controllers, models, middleware, validators, and utilities. New modules can be added under the same pattern without changing existing modules. For production scale, this app can be split into auth/task services, fronted by a load balancer, backed by MongoDB indexes and read replicas, with Redis for caching frequent reads and token/session denylisting. Logs can be shipped to a centralized platform, while Docker and CI/CD can provide repeatable deployments.

