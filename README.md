# 🎓 SemPrep — Your Semester Preparation Companion

<img width="1917" height="917" alt="Screenshot 2026-12-12 145150" src="https://github.com/user-attachments/assets/c37f170a-bf3d-435f-ad78-7345aa4b80b6" />

**SemPrep** is a student-focused academic platform designed to simplify semester preparation by bringing study resources, previous year question papers, video resources, and student collaboration together in one place.

The platform aims to make academic resources easier to access, organize, and share, starting with a college-first approach.

🌐 **Live Demo:** [Visit SemPrep](https://sem-prep-one.vercel.app)

---

## ✨ Features

- **Student Authentication** — Secure registration and login with JWT-based authentication.
- **Personalized Dashboard** — A dashboard tailored to the student's academic profile.
- **Subject Management** — Access subjects based on college, department, semester, and academic year.
- **Notes & Study Materials** — Access subject-wise academic resources.
- **Previous Year Questions (PYQs)** — Upload and access previous year question papers.
- **Video Resources** — Organize learning videos according to subjects.
- **Admin Dashboard** — Manage subjects and upload academic resources.
- **Student Community** — A platform for students to connect and collaborate.
- **Cloud File Storage** — Store and manage PDF resources using ImageKit.

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs

### Cloud & Deployment
- MongoDB Atlas
- ImageKit
- Vercel — Frontend Deployment
- Render — Backend Deployment
- Git & GitHub

---

## 🏗️ Project Architecture

```text
SemPrep/
│
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── app.js
│   └── server.js
│
└── Frontend/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── context/
    │   ├── layouts/
    │   ├── pages/
    │   ├── services/
    │   └── App.jsx
    ├── index.html
    └── package.json
```

---

## ⚙️ Getting Started

Follow these steps to run SemPrep locally.

### 1. Clone the repository

```bash
git clone https://github.com/usernameayush7/SemPrep.git
cd SemPrep
```

### 2. Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file inside the Backend directory:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Add your ImageKit credentials using the environment variable names expected by your backend configuration.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The application should now be available at:

```text
http://localhost:5173
```

---

## 🔐 Authentication & Security

- JWT-based authentication.
- HTTP-only authentication cookies.
- Password hashing using bcryptjs.
- Protected API routes.
- Role-based access control for administrators.
- Environment variables for sensitive configuration.

---

## 🎯 Project Goals

SemPrep is being developed with the following long-term goals:

- Expand support to multiple colleges.
- Improve student collaboration.
- Introduce AI-powered academic assistance.
- Add mock tests and personalized learning recommendations.
- Build a comprehensive semester preparation ecosystem.

---

## 👨‍💻 Developer

**Ayush**

Computer Science & Engineering Student | Full Stack Developer

- GitHub: [@usernameayush7](https://github.com/usernameayush7)

---

## ⭐ Support

If you find SemPrep interesting, consider giving this repository a ⭐ on GitHub.

**Built with the goal of making semester preparation simpler and more accessible.**
