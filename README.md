# Task Tracker — Full-Stack Task Management System

A full-stack **Task Management System** built with **React**, **Node.js**, **Express.js**, and **MongoDB**. Supports user authentication with JWT, complete task lifecycle tracking, analytics dashboard, status & priority filtering, title search, custom sorting, pagination, responsive design, and dark mode.

---

## Tech Stack

- **Frontend**: React 18, Vite, Lucide Icons, Custom CSS Design System (CSS Variables, Flexbox/Grid, Dark Mode)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) with `bcryptjs` password hashing
- **Input Validation**: `express-validator`

---

## Features

- 🔐 **Authentication**: User Signup & Login with JWT token authentication and password encryption.
- 📋 **Task CRUD**: Create, read, update, delete, and mark tasks as completed (`Todo`, `In Progress`, `Done`).
- 📊 **Analytics Dashboard**: Real-time stats showing Total Tasks, Completed Tasks, Pending Tasks, and Completion Rate %.
- 🔍 **Search & Filter**: Filter by Status (`Todo`, `In Progress`, `Done`) and Priority (`Low`, `Medium`, `High`), with real-time title search.
- ⚡ **Sorting & Pagination**: Sort by Due Date, Priority, or Creation Date (Asc/Desc) with multi-page navigation.
- 🌙 **Dark Mode**: Complete Light & Dark theme toggle with persistent user preference.
- 📱 **Responsive Design**: Mobile, tablet, and desktop optimized interface.

---

## Setup & Running Instructions

### 1. Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **MongoDB** (Local `mongod` service or MongoDB Atlas URI)

---

### 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env` file in `backend/`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/tasktracker
   JWT_SECRET=your_jwt_secret_key_here
   NODE_ENV=development
   ```

4. Start MongoDB service locally (if using local MongoDB):
   ```bash
   mongod
   ```

5. Start the backend server:
   ```bash
   # Development mode with hot-reloading
   npm run dev

   # Production mode
   npm start
   ```
   The backend API will run on `http://localhost:5000`.

---

### 3. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The React frontend application will open on `http://localhost:5173`.

---

## API Endpoints

### Authentication

| Method | Endpoint | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Register a new user | No |
| `POST` | `/api/auth/login` | Authenticate user & return JWT token | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes (Bearer Token) |

### Task Management & Analytics

| Method | Endpoint | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/tasks` | Fetch user tasks (supports search, filter, sort, pagination) | Yes (Bearer Token) |
| `POST` | `/api/tasks` | Create a new task | Yes (Bearer Token) |
| `GET` | `/api/tasks/:id` | Get single task details | Yes (Bearer Token) |
| `PUT` | `/api/tasks/:id` | Update task fields | Yes (Bearer Token) |
| `PATCH` | `/api/tasks/:id/complete` | Toggle task completed status | Yes (Bearer Token) |
| `DELETE` | `/api/tasks/:id` | Delete a task | Yes (Bearer Token) |
| `GET` | `/api/tasks/analytics` | Retrieve task analytics metrics for active user | Yes (Bearer Token) |

---

## Query Parameters for `GET /api/tasks`

- `search`: Filter tasks by title substring (case-insensitive)
- `status`: Filter by status (`Todo`, `In Progress`, `Done`)
- `priority`: Filter by priority (`Low`, `Medium`, `High`)
- `sortBy`: Field to sort by (`createdAt`, `dueDate`, `priority`)
- `sortOrder`: Sort direction (`asc` or `desc`)
- `page`: Page number (default: `1`)
- `limit`: Items per page (default: `6`)

---

## Design Decisions

1. **JWT Authentication**:
   Using stateless JWT tokens stored securely on client-side `localStorage` and sent in the `Authorization: Bearer <token>` header for protected API endpoints. Password hashes are generated with `bcryptjs` (salt factor 10) before saving user documents.

2. **MongoDB Schema Design & Task-User Relationship**:
   Tasks store a reference to the owner's `user` ObjectId (`ref: 'User'`). All task CRUD queries strictly scope filters to `user: req.user._id` so users can only view, modify, or delete their own data.

3. **MongoDB Performance Optimization & Indexing**:
   Compound MongoDB indexes were created on `{ user: 1, status: 1 }`, `{ user: 1, priority: 1 }`, `{ user: 1, dueDate: 1 }`, and `{ user: 1, createdAt: -1 }`. When sorting by priority rank (`High` > `Medium` > `Low`), a MongoDB `$switch` aggregation pipeline is used to dynamically project priority weight and calculate total pagination facets efficiently.

4. **Global Centralized Error Handling**:
   Express error middleware catches all asynchronous errors, Mongoose validation errors, duplicate key constraints, and missing routes (`404`), standardizing error responses in a clean `{ success: false, message: "..." }` format.

5. **Frontend Architecture & Context API**:
   - `AuthContext` manages token storage, auto-login initialization, and login/signup state.
   - `ThemeContext` toggles Light/Dark CSS dataset attributes on `<html>`, persisting theme preferences in `localStorage`.
   - Modals and forms feature client-side validation and loading states to ensure a smooth user experience.
