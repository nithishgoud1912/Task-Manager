# Task Manager Frontend

A modern, responsive React.js frontend for the Task Manager application with strict role-based access control (RBAC) and project member assignment constraints.

## 🚀 Features

### Authentication & Security
- **Complete Auth Flow**: Registration, Login, Email Verification, Password Reset
- **JWT Authentication**: Automatic token refresh with Axios interceptors
- **Protected Routes**: Route guards for authenticated users only

### Role-Based Access Control (RBAC)
Implements a strict three-tier permission system:

#### Admin (Project Creator)
- Full control over project
- Can delete projects
- Can change member roles
- Can add/remove members
- Can create/edit/delete tasks

#### Project Admin
- Can edit project details
- Can add/remove members (cannot change roles)
- Can create/edit tasks
- Cannot delete projects

#### Member
- View-only access to projects
- Can edit tasks they created or are assigned to
- Cannot create tasks or manage members

### Project Management
- **Dashboard**: View all projects with status/priority badges
- **Project Cards**: Color-coded status and priority indicators
- **Project Details**: Comprehensive project information with member list
- **Edit/Delete**: Role-based project management

### Task Management
- **Task Board**: Paginated task list (10 per page)
- **Filters**: Filter by status and priority
- **CRITICAL - Member-Only Assignment**: 
  - Multi-select dropdown for task assignment
  - **ONLY project members** can be assigned to tasks
  - Fetches members from `/projects/:projectId/members` endpoint
  - Frontend validation prevents non-member assignment

### UI/UX
- **Premium Design**: Modern gradient backgrounds, smooth animations
- **Responsive**: Mobile-first design with Tailwind CSS
- **Toast Notifications**: Real-time feedback for all actions
- **Loading States**: Spinners and skeleton screens
- **Error Handling**: Field-specific validation errors

## 🛠️ Tech Stack

- **React 18+**: Modern React with hooks
- **JavaScript**: ES6+ syntax
- **Tailwind CSS**: Utility-first CSS framework
- **React Router**: Client-side routing
- **Axios**: HTTP client with interceptors
- **Zustand**: Lightweight state management
- **Vite**: Fast build tool and dev server

## 📋 Prerequisites

- Node.js 16+ and npm
- Backend API running on `http://localhost:8000`

## 🔧 Installation

1. **Navigate to the project directory**:
   ```bash
   cd Task-Frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to `http://localhost:5173`

## 📁 Project Structure

```
Task-Frontend/
├── src/
│   ├── api/
│   │   └── axios.js              # Axios instance with interceptors
│   ├── components/
│   │   ├── CreateProjectForm.jsx
│   │   ├── CreateTaskForm.jsx    # CRITICAL: Member-only assignment
│   │   ├── EditProjectForm.jsx
│   │   ├── EditTaskForm.jsx      # CRITICAL: Member-only assignment
│   │   ├── LoadingSpinner.jsx
│   │   ├── ManageMembersModal.jsx
│   │   ├── Modal.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── TaskList.jsx
│   │   └── Toast.jsx
│   ├── hooks/
│   │   └── usePermissions.js     # RBAC permission logic
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── ForgotPassword.jsx
│   │   ├── Login.jsx
│   │   ├── ProjectDetails.jsx
│   │   ├── Register.jsx
│   │   ├── ResetPassword.jsx
│   │   └── VerifyEmail.jsx
│   ├── store/
│   │   ├── authStore.js          # Authentication state
│   │   └── toastStore.js         # Toast notifications
│   ├── utils/
│   │   ├── errorHandler.js       # API error parsing
│   │   └── validation.js         # Form validation utilities
│   ├── App.jsx                   # Main app with routing
│   ├── main.jsx                  # Entry point
│   └── index.css                 # Tailwind + custom styles
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

## 🔑 Key Implementation Details

### 1. Automatic Token Refresh
The Axios interceptor automatically handles 401 errors by calling `/auth/refresh-access-token`. If refresh fails, the user is redirected to login.

### 2. CRITICAL: Task Assignment Validation
Both `CreateTaskForm.jsx` and `EditTaskForm.jsx` implement strict member-only assignment:
- Fetch project members from `/projects/:projectId/members`
- Multi-select dropdown populated ONLY with project members
- Backend will reject assignments of non-members with 400 error

### 3. Permission System
The `usePermissions` hook centralizes all RBAC logic:
- Checks user role in project
- Returns permission flags for UI rendering
- Includes `canEditSpecificTask()` for member task editing

### 4. Form Validation
Client-side validation before API calls:
- Email format validation
- Username: 3-30 chars, alphanumeric + underscore
- Password: minimum 8 characters
- Due dates: must be in the future (ISO 8601)

### 5. Error Handling
Comprehensive error handling:
- Parse API error responses
- Display field-specific errors (422 status)
- Show user-friendly messages
- Toast notifications for all actions

## 🎨 Design System

### Colors
- **Primary**: Blue shades for main actions
- **Success**: Green for completed/success states
- **Warning**: Yellow/Orange for pending/medium priority
- **Danger**: Red for high priority/delete actions

### Badges
- **Status**: Pending (yellow), In Progress (blue), Completed (green)
- **Priority**: Low (gray), Medium (yellow), High (red)
- **Roles**: Admin (purple), Project Admin (blue), Member (green)

### Animations
- Fade-in for modals and toasts
- Slide-up for modal content
- Hover effects on cards and buttons
- Smooth transitions throughout

## 🔒 Security Features

1. **httpOnly Cookies**: JWT tokens stored securely
2. **CORS**: withCredentials enabled for cross-origin requests
3. **Protected Routes**: Authentication required for dashboard/projects
4. **Role Validation**: Frontend enforces RBAC (backend is source of truth)
5. **Input Sanitization**: All form inputs validated before submission

## 📝 API Integration

Base URL: `http://localhost:8000/api/v1`

### Authentication Endpoints
- POST `/auth/register` - User registration
- POST `/auth/login` - User login
- POST `/auth/logout` - User logout
- GET `/auth/verify-email` - Email verification
- POST `/auth/forgot-password` - Request password reset
- POST `/auth/reset-password` - Reset password
- POST `/auth/refresh-access-token` - Refresh JWT token
- GET `/auth/current-user` - Get current user
- GET `/auth/search-user` - Search users for project members

### Project Endpoints
- GET `/projects` - Get all user projects
- POST `/projects` - Create project
- GET `/projects/:id` - Get project details
- PATCH `/projects/:id` - Update project
- DELETE `/projects/:id` - Delete project (Admin only)
- GET `/projects/:id/members` - Get project members
- POST `/projects/:id/members` - Add member
- POST `/projects/:id/members/remove` - Remove member
- PATCH `/projects/:id/members` - Change member role (Admin only)

### Task Endpoints
- POST `/tasks/project/:projectId` - Create task
- GET `/tasks/project/:projectId` - Get project tasks (with filters)
- GET `/tasks/:id` - Get task details
- PATCH `/tasks/:id` - Update task
- DELETE `/tasks/:id` - Delete task (Admin only)

## 🐛 Troubleshooting

### CORS Errors
Ensure backend has CORS configured to allow `http://localhost:5173` with credentials.

### 401 Errors
Check that cookies are being sent with requests (`withCredentials: true`).

### Task Assignment Fails
Verify that only project members are being assigned. Check `/projects/:projectId/members` response.

### Build Errors
Clear node_modules and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📄 License

This project is part of the Task Manager application.

## 👥 Contributing

This is a production-ready frontend implementation following best practices for:
- React component architecture
- State management
- API integration
- Error handling
- User experience
- Security
