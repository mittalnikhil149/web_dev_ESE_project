# HackMate — Hackathon Team Formation and Recruitment Platform

> Complete MCA Student Project — Full-Stack MERN Application built with React.js (Vite), Node.js, Express.js, MongoDB (Mongoose), and Tailwind CSS.

---

## 1. Project Overview

**HackMate** is a complete web application designed for college and university students to discover, form, and recruit multidisciplinary teams for hackathons and design sprints.

If a team leader needs a React frontend developer, backend engineer, AI/ML specialist, or UI/UX designer, they can publish a targeted recruitment opening. Interested students can browse active opportunities, review project requirements, pitch themselves with a join request, or send private in-app inquiries to the team leader.

---

## 2. Technology Stack

### Frontend:
- **Library/Framework:** React 18+ with Vite
- **Styling:** Tailwind CSS (Custom Indigo/Navy Design System)
- **Routing:** React Router DOM (v7)
- **HTTP Client:** Axios with JWT request interceptors
- **Icons:** Lucide React & Custom Accessible SVG Components
- **Language:** JavaScript (ES6+), HTML5, CSS3

### Backend:
- **Runtime:** Node.js (v18+)
- **Framework:** Express.js (Modular MVC-style REST API)
- **Database:** MongoDB with **Mongoose** ODM
- **Authentication:** JSON Web Tokens (JWT) & `bcryptjs` password hashing (salt rounds: 10)
- **Security:** Helmet HTTP headers, CORS origin whitelist, Express Rate Limiter
- **Architecture:** Modular Models-Controllers-Routes-Middleware pattern

---

## 3. System Architecture & MongoDB Schema Design

```mermaid
erDiagram
    USERS ||--o{ TEAMS : "leads"
    USERS ||--o{ JOIN_REQUESTS : "applies"
    USERS ||--o{ MESSAGES : "sends"
    USERS ||--o{ NOTIFICATIONS : "receives"
    TEAMS ||--o{ RECRUITMENTS : "posts"
    TEAMS ||--o{ MESSAGES : "receives"
    RECRUITMENTS ||--o{ JOIN_REQUESTS : "receives"

    USERS {
        ObjectId _id PK
        string name
        string email UK
        string password_hash
        string college
        string bio
        string github_url
        string[] skills
        date created_at
    }

    TEAMS {
        ObjectId _id PK
        string team_name
        ObjectId leader_id FK
        string hackathon_name
        string project_title
        string project_description
        int max_members
        array members "user_id, member_role, joined_at"
        date created_at
    }

    RECRUITMENTS {
        ObjectId _id PK
        ObjectId team_id FK
        string position_title
        string required_skills
        int openings
        date deadline
        string description
        enum status "open, closed"
        date created_at
    }

    JOIN_REQUESTS {
        ObjectId _id PK
        ObjectId recruitment_id FK
        ObjectId applicant_id FK
        string introduction
        enum status "pending, accepted, rejected"
        date created_at
        date reviewed_at
    }

    MESSAGES {
        ObjectId _id PK
        ObjectId team_id FK
        ObjectId sender_id FK
        string subject
        string message
        date created_at
    }

    NOTIFICATIONS {
        ObjectId _id PK
        ObjectId user_id FK
        enum type "join_request, application_accepted, application_rejected, new_message, team_update"
        string title
        string message
        ObjectId related_id
        boolean is_read
        date created_at
    }
```

---

## 4. Key Functional Features

1. **Dual Role in Single Account:**
   - Any student can search and apply to openings as an applicant.
   - Creating a team immediately elevates the student to a Team Leader without separate logins.

2. **Safe Atomic Approval Workflow:**
   - Team leaders accept or reject join requests directly from their dashboard.
   - Approving an application uses atomic Mongoose `findOneAndUpdate` operations with capacity guards and rollback compensation:
     - Validates that remaining `openings > 0` and `members.length < max_members`.
     - Atomically adds the student to the team's `members` array with the recruited role.
     - Atomically decrements vacancy `openings` by 1.
     - Automatically sets recruitment `status` to `'closed'` when `openings` reaches 0.
     - Creates a `Notification` for the applicant.

3. **Duplicate Application Prevention:**
   - Compound unique index `{ recruitment_id: 1, applicant_id: 1 }` in `JoinRequest` plus controller checks prevent duplicate applications (HTTP 409 Conflict).

4. **In-App Inquiries (Contact Leader):**
   - Students can send questions directly through the app without exposing phone numbers or personal emails publicly.
   - Inquiries appear in the Team Leader's dashboard under "Received Inquiries".

5. **Multi-Criteria Filtering & Search:**
   - Explore openings by role (Frontend, Backend, Full Stack, UI/UX, AI/ML, Mobile).
   - Filter by tech skills (React, Node.js, Python, Figma, Tailwind, etc.).
   - Filter by recruitment status (Open Only, Closed, All).

---

## 5. Project Directory Structure

```
HackMate/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplyModal.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── ContactModal.jsx
│   │   │   ├── CreateRecruitmentModal.jsx
│   │   │   ├── CreateTeamModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── GithubIcon.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── RecruitmentCard.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── layouts/
│   │   │   ├── Footer.jsx
│   │   │   └── Navbar.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ExploreTeams.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── TeamDetails.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/
│   ├── database/
│   │   └── seedDb.js
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── jwt.js
│   │   ├── controllers/
│   │   │   ├── application.controller.js
│   │   │   ├── auth.controller.js
│   │   │   ├── message.controller.js
│   │   │   ├── notification.controller.js
│   │   │   ├── recruitment.controller.js
│   │   │   ├── team.controller.js
│   │   │   └── user.controller.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js
│   │   │   └── error.middleware.js
│   │   ├── models/
│   │   │   ├── JoinRequest.js
│   │   │   ├── Message.js
│   │   │   ├── Notification.js
│   │   │   ├── Recruitment.js
│   │   │   ├── Team.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── application.routes.js
│   │   │   ├── auth.routes.js
│   │   │   ├── index.js
│   │   │   ├── message.routes.js
│   │   │   ├── notification.routes.js
│   │   │   ├── recruitment.routes.js
│   │   │   ├── team.routes.js
│   │   │   └── user.routes.js
│   │   ├── validators/
│   │   │   ├── auth.validator.js
│   │   │   └── team.validator.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── .env
│   └── package.json
└── README.md
```

---

## 6. REST API Endpoints Specification

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| **GET** | `/health` | Check API and MongoDB status | No |
| **POST** | `/auth/register` | Register new student profile & skills | No |
| **POST** | `/auth/login` | Authenticate user & issue JWT | No |
| **GET** | `/auth/me` | Fetch authenticated session profile | Yes (Bearer) |
| **GET** | `/users/me` | Get current user's profile and skills | Yes (Bearer) |
| **PATCH** | `/users/me` | Update college, bio, GitHub, skills | Yes (Bearer) |
| **POST** | `/teams` | Create new hackathon team | Yes (Bearer) |
| **GET** | `/teams` | Get all teams with member counts | Optional |
| **GET** | `/teams/:id` | Get team details, members, & recruitments | Optional |
| **PATCH** | `/teams/:id` | Update team details (Leader only) | Yes (Bearer) |
| **GET** | `/teams/:id/members` | Get team member roster | No |
| **POST** | `/teams/:id/contact` | Send in-app message to leader | Yes (Bearer) |
| **GET** | `/teams/:id/messages` | Get messages for team (Leader only) | Yes (Bearer) |
| **POST** | `/recruitments` | Post recruitment opening (Leader only) | Yes (Bearer) |
| **GET** | `/recruitments` | Filter recruitments by role, skill, status | Optional |
| **GET** | `/recruitments/:id` | Get single recruitment post | Optional |
| **PATCH** | `/recruitments/:id` | Update opening requirements (Leader only) | Yes (Bearer) |
| **PATCH** | `/recruitments/:id/status`| Toggle Open/Closed status (Leader only) | Yes (Bearer) |
| **POST** | `/recruitments/:id/apply` | Submit join request with pitch note | Yes (Bearer) |
| **GET** | `/recruitments/:id/applications` | Review applicants (Leader only) | Yes (Bearer) |
| **GET** | `/applications/me` | Get all submitted join requests | Yes (Bearer) |
| **PATCH** | `/applications/:id/status` | Accept or Reject request (Leader only) | Yes (Bearer) |
| **GET** | `/messages/received` | Get all contact inquiries across teams | Yes (Bearer) |
| **GET** | `/notifications` | Get user notifications and unread count | Yes (Bearer) |
| **PATCH** | `/notifications/:id/read` | Mark single notification as read | Yes (Bearer) |
| **PATCH** | `/notifications/read-all` | Mark all notifications as read | Yes (Bearer) |

---

## 7. Local Setup and Installation Guide

### Prerequisites
1. **Node.js**: v18 or higher (`node -v`)
2. **npm**: v9 or higher (`npm -v`)
3. **MongoDB**:
   - **Option A (Local):** Install [MongoDB Community Server](https://www.mongodb.com/try/download/community) (and optionally MongoDB Compass) and ensure the `MongoDB` service is running on `mongodb://127.0.0.1:27017`.
   - **Option B (Cloud):** Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and copy your connection string into `MONGODB_URI`.

---

### Step 1: Backend Dependencies & Environment Setup

1. Open a terminal in the `server` folder:
   ```powershell
   cd d:\HackMate\server
   npm install
   ```
2. Configure `server/.env` (copy from `server/.env.example` if needed):
   ```ini
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173

   MONGODB_URI=mongodb://127.0.0.1:27017/hackmate_db

   JWT_SECRET=hackmate_jwt_secret_key_student_project_2026
   JWT_EXPIRES_IN=7d
   ```
   *(If using MongoDB Atlas, replace `MONGODB_URI` with your `mongodb+srv://...` connection string.)*

---

### Step 2: Seed Sample Hackathon Data

1. Populate realistic student, team, recruitment, join request, message, and notification seed data into MongoDB:
   ```powershell
   npm run db:seed
   ```
   *(Mongoose automatically creates the `hackmate_db` database and all collections with indexes.)*

2. Start the backend server:
   ```powershell
   npm run dev
   ```
   Server will start at `http://localhost:5000` and display:
   `Connected to MongoDB: 127.0.0.1 (hackmate_db)`

---

### Step 3: Frontend Startup

1. Open a separate terminal in the `client` folder:
   ```powershell
   cd d:\HackMate\client
   npm install
   ```
2. Start the Vite development server:
   ```powershell
   npm run dev
   ```
3. Open your browser and navigate to:
   `http://localhost:5173/`

---

## 8. Seed Demo Accounts for Viva / Testing

All demo accounts share the password: **`Password@123`**

| Role | Email | College | Key Features to Test |
|---|---|---|---|
| **Team Leader** | `aarav.sharma@example.com` | KIET Ghaziabad | Leads *CodeCraft Innovators*. Review applicants, accept/reject join requests, post openings. |
| **Team Leader** | `sneha.patel@example.com` | VJTI Mumbai | Leads *EcoByte Collective*. Closed and open recruitments, contact inquiries. |
| **Student / Member** | `rohit.verma@example.com` | SRM Chennai | Confirmed team member of CodeCraft Innovators. View application status. |
| **Student / Applicant** | `priya.nair@example.com` | BITS Pilani | Has pending join request for Frontend React Developer position. |
| **Student / Builder** | `vikram.singh@example.com` | DTU Delhi | Leads *FinFlow Labs*, applied to EcoByte, sent inquiry message. |

---

## 9. Viva Voce Questions & Answers (Examiner Preparation)

**Q1: Why did you use MongoDB and Mongoose for HackMate?**
> *Answer:* MongoDB's flexible document model fits student profiles (embedded `skills` array) and team rosters (embedded `members` subdocuments with `User` references) naturally without needing extra join tables. Mongoose provides schema validation, type casting, `populate()` for referenced documents (`leader_id`, `team_id`, `recruitment_id`, `applicant_id`), and compound unique indexes.

**Q2: How is authentication implemented securely?**
> *Answer:* We use **JWT (JSON Web Tokens)** with the `jsonwebtoken` library. Passwords are never stored in plaintext; they are hashed with `bcryptjs` using 10 salt rounds (`password_hash` with `select: false` in the Mongoose schema). Protected routes use `authenticateToken` middleware to verify the Bearer token and look up the user in MongoDB.

**Q3: How do you ensure safe team membership and vacancy updates when accepting a join request?**
> *Answer:* In `application.controller.js`, `updateApplicationStatus` uses atomic `findOneAndUpdate` queries with conditional filters: claiming the `pending` request, decrementing `openings` only if `openings > 0`, and pushing the applicant into `Team.members` only if not already a member and `members.length < max_members` (with rollback compensation if any step fails). When `openings` reaches 0, the recruitment automatically closes.

**Q4: How do you prevent unauthorized users from modifying another team's openings or approving candidates?**
> *Answer:* Authorization is enforced on the server side in `team.controller.js`, `recruitment.controller.js`, and `application.controller.js` by verifying `team.leader_id.toString() === req.user.id`. Non-leaders receive HTTP 403 Forbidden.

**Q5: How does the application prevent duplicate join requests?**
> *Answer:* The `JoinRequest` Mongoose schema enforces a compound unique index on `{ recruitment_id: 1, applicant_id: 1 }`. Additionally, `applyForRecruitment` checks for existing applications beforehand and returns HTTP 409 Conflict if one already exists.
