# ⚡ TaskFlow — Team Task Manager

A full-stack web application for managing projects and tasks with **role-based access control** (Admin / Member).

Built with **React**, **Node.js**, **Express**, and **MongoDB**.

---

## 🚀 Live Demo

> Add your Railway URL here after deployment: `https://your-app.railway.app`

---

## ✨ Features

- 🔐 **Authentication** — Secure signup & login with JWT tokens
- 📁 **Project Management** — Create, view, and delete projects
- 👥 **Team Management** — Invite members by email, assign roles (Admin / Member)
- 📋 **Kanban Board** — Drag-free visual board with To Do / In Progress / Done columns
- ✅ **Task Management** — Create tasks with title, description, priority, due date, and assignee
- 🎯 **Role-Based Access**:
  - **Admin** — Full control: create/edit/delete tasks, manage members
  - **Member** — Can update status of tasks assigned to them
- 📊 **Dashboard** — Overview stats: total tasks, overdue, in progress, done
- 📱 **Responsive** — Works on mobile and desktop

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (cloud) |
| Auth | JWT (JSON Web Tokens) |
| Styling | Custom CSS with design system |
| Deployment | Railway |

---

## 📁 Project Structure

```
team-task-manager/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # Register, Login, Profile
│   │   ├── projectController.js # Project CRUD + Members
│   │   └── taskController.js  # Task CRUD + Dashboard
│   ├── middleware/
│   │   └── auth.js            # JWT verification middleware
│   ├── models/
│   │   ├── User.js            # User schema
│   │   ├── Project.js         # Project schema (with members)
│   │   └── Task.js            # Task schema
│   ├── routes/
│   │   ├── auth.js            # /api/auth routes
│   │   ├── projects.js        # /api/projects routes
│   │   └── tasks.js           # /api/tasks routes
│   ├── .env.example           # Environment variable template
│   └── server.js              # App entry point
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── Navbar.jsx     # Top navigation bar
│       │   └── PrivateRoute.jsx # Route guard for auth
│       ├── context/
│       │   └── AuthContext.jsx # Global auth state
│       ├── pages/
│       │   ├── Login.jsx      # Login page
│       │   ├── Register.jsx   # Register page
│       │   ├── Dashboard.jsx  # Stats + recent tasks
│       │   ├── Projects.jsx   # Projects list
│       │   └── ProjectDetail.jsx # Kanban board + team
│       ├── services/
│       │   └── api.js         # All API calls (axios)
│       ├── App.jsx            # Routes setup
│       └── index.js           # React entry point
│
├── railway.toml               # Railway deployment config
├── nixpacks.toml              # Build config
└── README.md
```

---

## ⚙️ Local Setup (Run on Your Computer)

### Prerequisites
- [Node.js](https://nodejs.org) v18 or higher
- A free [MongoDB Atlas](https://mongodb.com/atlas) account

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/team-task-manager.git
cd team-task-manager
```

---

### Step 2 — Set Up MongoDB Atlas

1. Go to [mongodb.com/atlas](https://mongodb.com/atlas) → Sign up free
2. Create a **free M0 cluster**
3. Under **Database Access** → Add a database user with a username & password
4. Under **Network Access** → Add IP Address → click **Allow Access from Anywhere**
5. Under **Database** → Connect → Drivers → copy the connection string

It looks like:
```
mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/taskmanager
```

---

### Step 3 — Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and fill in your values:

```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/taskmanager
JWT_SECRET=pick_any_long_random_string_here_like_abc123xyz
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

---

### Step 4 — Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

### Step 5 — Run the Application

Open **two terminal windows**:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```
You should see:
```
🚀 Server running on port 5000
✅ MongoDB Connected!
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
```

The app opens automatically at **http://localhost:3000** 🎉

---

## 📖 How to Use

### 1. Create an Account
- Go to `/register`
- Enter your name, email, and password
- You're logged in automatically

### 2. Create a Project
- Click **"+ New Project"** on the Dashboard or Projects page
- Give it a name and optional description

### 3. Add Team Members
- Open a project → click **"👥 Members"**
- Enter a team member's email (they must already have an account)
- Choose their role: **Admin** or **Member**

### 4. Create Tasks (Admin only)
- Inside a project, click **"+ Add Task"**
- Fill in: title, description, priority, due date, and assign to a member

### 5. Update Task Status
- **Admins** can change any task's status
- **Members** can change status only on tasks assigned to them
- Use the dropdown at the bottom of each task card

### 6. Dashboard
- The dashboard shows a summary of all tasks across all your projects
- Overdue tasks are highlighted in red

---

## 🚀 Deployment on Railway

### Step 1 — Push to GitHub

```bash
# In the root folder of the project
git init
git add .
git commit -m "Initial commit: Full-stack Task Manager"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/team-task-manager.git
git push -u origin main
```

### Step 2 — Deploy on Railway

1. Go to [railway.app](https://railway.app) → Sign up with GitHub
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select your `team-task-manager` repository
4. Railway will auto-detect the config from `railway.toml`

### Step 3 — Add Environment Variables on Railway

In your Railway project → **Variables** tab → add these:

| Variable | Value |
|----------|-------|
| `MONGO_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | Any long random secret string |
| `NODE_ENV` | `production` |
| `CLIENT_URL` | Your Railway app URL (e.g. `https://taskflow.railway.app`) |

### Step 4 — Get Your Live URL

Railway gives you a public URL automatically. Find it under **Settings → Domains**.

Share that URL — your app is live! 🌍

---

## 🔐 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | Get all my projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Get single project |
| PUT | `/api/projects/:id` | Update project (Admin) |
| DELETE | `/api/projects/:id` | Delete project (Admin) |
| POST | `/api/projects/:id/members` | Add member (Admin) |
| DELETE | `/api/projects/:id/members/:userId` | Remove member (Admin) |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks/dashboard` | Dashboard stats + tasks |
| GET | `/api/tasks/:projectId` | Get project tasks |
| POST | `/api/tasks/:projectId` | Create task (Admin) |
| PUT | `/api/tasks/:projectId/:taskId` | Update task |
| DELETE | `/api/tasks/:projectId/:taskId` | Delete task (Admin) |

---

## 👨‍💻 Author

Built as a full-stack assessment project.

---

## 📄 License

MIT — free to use for learning and portfolio purposes.
