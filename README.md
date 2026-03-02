# 📋 MERN Task Manager with RBAC

A production-ready Task Management System built with the MERN stack (MongoDB, Express, React, Node.js). This application features advanced authentication, Role-Based Access Control (RBAC), and a polished UI.

## 🚀 Features

### 🔐 Authentication & Security
- **JWT Authentication**: Secure Access and Refresh tokens
- **HttpOnly Cookies**: Prevents XSS attacks
- **Email Verification**: User account verification via email
- **Password Reset**: Secure forgot/reset password flow
- **Profile Management**: Update details, change password, delete account

### 👥 Role-Based Access Control (RBAC)
- **Admin**: Full control over projects, tasks, and members
- **Project Admin**: Can manage specific projects and tasks
- **Member**: View-only access and task updating capabilities

### 🛠️ Functionality
- **Project Management**: Create, edit, delete, and view details
- **Task Management**: Kanban-style task tracking with priorities and due dates
- **Team Collaboration**: Assign members to projects and tasks
- **Responsive Design**: Modern UI built with Tailwind CSS

---

## 📂 Project Structure

- **`Backend/`**: Node.js & Express API
- **`Task-Frontend/`**: React + Vite Application
- **`API_Quick_Reference.md`**: Detailed API endpoint documentation

---

## 🛠️ Setup & Installation

### 1. Backend Setup
```bash
cd Backend
npm install
# Create .env file based on .env.example
npm run dev
```

### 2. Frontend Setup
```bash
cd Task-Frontend
npm install
# Create .env file based on .env.example
npm run dev
```

---

## 🔒 Environment Variables

**Note:** You must create `.env` files in both folders. Use the provided `.env.example` files as templates.

**Backend (.env):**
- MongoDB connection string
- JWT secrets
- Email credentials

**Frontend (.env):**
- API Base URL

---

## 📝 API Documentation

For a full list of available API endpoints, response structures, and examples, please refer to the [API Quick Reference](API_Quick_Reference.md).

---

## 📜 License

This project is open source and available under the [MIT License].
