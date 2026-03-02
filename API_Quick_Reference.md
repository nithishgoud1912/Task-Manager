# Task Manager API - Complete Reference Guide

**Base URL:** `http://localhost:8000/api/v1`  
**Authentication:** JWT Bearer Token (httpOnly cookies)  
**Date Format:** ISO 8601 (YYYY-MM-DDTHH:mm:ss.sssZ)

---

## 📋 Table of Contents
1. [Authentication Endpoints](#authentication-endpoints)
2. [Project Endpoints](#project-endpoints)
3. [Task Endpoints](#task-endpoints)
4. [Data Models](#data-models)
5. [User Roles](#user-roles)
6. [Error Codes](#error-codes)

---

## 🔐 Authentication Endpoints

### POST `/auth/register`
**Purpose:** Register new user  
**Auth Required:** No

**Request Body:**
```json
{
  "username": "string (3-30 chars, alphanumeric + _)",
  "email": "string (valid email)",
  "password": "string (min 8 chars)",
  "fullName": "string (2-50 chars)"
}
```

**Success Response (201):**
```json
{
  "statusCode": 201,
  "data": {
    "_id": "ObjectId",
    "username": "johndoe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "isEmailVerified": false,
    "createdAt": "2026-02-03T10:30:00.000Z",
    "updatedAt": "2026-02-03T10:30:00.000Z"
  },
  "message": "User registered successfully. Please verify your email.",
  "success": true
}
```

---

### GET `/auth/verify-email?verificationToken=<token>`
**Purpose:** Verify email address  
**Auth Required:** No

**Query Parameters:**
- `verificationToken` (string, required): Token from verification email

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    "isEmailVerified": true,
    "message": "Email verified successfully"
  },
  "success": true
}
```

---

### POST `/auth/login`
**Purpose:** User login  
**Auth Required:** No

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    "user": {
      "_id": "ObjectId",
      "username": "johndoe",
      "email": "john@example.com",
      "fullName": "John Doe",
      "isEmailVerified": true
    },
    "accessToken": "jwt_token",
    "refreshToken": "jwt_refresh_token"
  },
  "message": "User logged in successfully",
  "success": true
}
```

**Note:** Tokens are also set as httpOnly cookies

---

### POST `/auth/logout`
**Purpose:** Logout current user  
**Auth Required:** Yes

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {},
  "message": "User logged out successfully",
  "success": true
}
```

---

### GET `/auth/current-user`
**Purpose:** Get current user details  
**Auth Required:** Yes

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    "_id": "ObjectId",
    "username": "johndoe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "isEmailVerified": true
  },
  "message": "User fetched successfully",
  "success": true
}
```

---

### POST `/auth/change-password`
**Purpose:** Change user password  
**Auth Required:** Yes

**Request Body:**
```json
{
  "oldPassword": "string (required)",
  "newPassword": "string (required, min 8 chars)"
}
```

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {},
  "message": "Password changed successfully",
  "success": true
}
```

---

### POST `/auth/forgot-password`
**Purpose:** Request password reset  
**Auth Required:** No

**Request Body:**
```json
{
  "email": "string (required)"
}
```

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {},
  "message": "Forgot password email sent successfully",
  "success": true
}
```

---

### POST `/auth/reset-password`
**Purpose:** Reset password with token  
**Auth Required:** No

**Request Body:**
```json
{
  "verificationToken": "string (required)",
  "newPassword": "string (required, min 8 chars)"
}
```

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {},
  "message": "Password reset successfully",
  "success": true
}
```

---

### POST `/auth/refresh-access-token`
**Purpose:** Refresh access token  
**Auth Required:** No (requires refresh token)

**Request Body:**
```json
{
  "refreshToken": "string (optional if sent via cookie)"
}
```

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    "accessToken": "new_jwt_token",
    "refreshToken": "new_refresh_token"
  },
  "message": "Access token refreshed successfully",
  "success": true
}
```

---

### GET `/auth/search-user?search=<query>`
**Purpose:** Search users by username, email, or fullName  
**Auth Required:** Yes

**Query Parameters:**
- `search` (string, required): Search query

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": [
    {
      "_id": "ObjectId",
      "username": "johndoe",
      "email": "john@example.com",
      "fullName": "John Doe"
    }
  ],
  "message": "Users fetched successfully",
  "success": true
}
```

---

### DELETE `/auth/delete-account`
**Purpose:** Delete user account  
**Auth Required:** Yes

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {},
  "message": "Account deleted. Projects you joined were updated, projects you owned were removed.",
  "success": true
}
```

---

## 📁 Project Endpoints

### GET `/projects`
**Purpose:** Get all projects user is part of  
**Auth Required:** Yes

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": [
    {
      "_id": "ObjectId",
      "title": "Website Redesign",
      "description": "Redesign company website",
      "dueDate": "2026-03-15T00:00:00.000Z",
      "status": "in-progress",
      "priority": "high",
      "createdBy": "ObjectId",
      "tasks": ["taskId1", "taskId2"],
      "members": [
        {
          "user": {
            "_id": "ObjectId",
            "fullName": "John Doe",
            "username": "johndoe",
            "email": "john@example.com"
          },
          "role": "admin"
        }
      ],
      "createdAt": "2026-02-01T10:00:00.000Z",
      "updatedAt": "2026-02-03T10:00:00.000Z"
    }
  ],
  "message": "Projects fetched successfully",
  "success": true
}
```

---

### POST `/projects`
**Purpose:** Create new project  
**Auth Required:** Yes

**Request Body:**
```json
{
  "title": "string (required)",
  "description": "string (required)",
  "dueDate": "ISO8601 date (required, must be in future)",
  "status": "pending | in-progress | completed (optional, default: pending)",
  "priority": "low | medium | high (optional, default: medium)"
}
```

**Success Response (201):**
```json
{
  "statusCode": 201,
  "data": {
    "_id": "ObjectId",
    "title": "Website Redesign",
    "description": "Redesign company website",
    "dueDate": "2026-03-15T00:00:00.000Z",
    "status": "pending",
    "priority": "medium",
    "createdBy": "ObjectId",
    "tasks": [],
    "members": [
      {
        "user": "ObjectId",
        "role": "admin"
      }
    ]
  },
  "message": "Project created successfully",
  "success": true
}
```

---

### GET `/projects/:projectId`
**Purpose:** Get project details  
**Auth Required:** Yes  
**Role Required:** Admin | Project Admin | Member

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    "_id": "ObjectId",
    "title": "Website Redesign",
    "description": "Redesign company website",
    "dueDate": "2026-03-15T00:00:00.000Z",
    "status": "in-progress",
    "priority": "high",
    "createdBy": "ObjectId",
    "tasks": ["taskId1", "taskId2"],
    "members": [
      {
        "user": {
          "_id": "ObjectId",
          "fullName": "John Doe",
          "username": "johndoe",
          "email": "john@example.com"
        },
        "role": "admin"
      }
    ],
    "createdAt": "2026-02-01T10:00:00.000Z",
    "updatedAt": "2026-02-03T10:00:00.000Z"
  },
  "message": "Project fetched successfully",
  "success": true
}
```

---

### PATCH `/projects/:projectId`
**Purpose:** Update project  
**Auth Required:** Yes  
**Role Required:** Admin | Project Admin

**Request Body (all fields optional):**
```json
{
  "title": "string",
  "description": "string",
  "dueDate": "ISO8601 date",
  "status": "pending | in-progress | completed",
  "priority": "low | medium | high"
}
```

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    // Updated project object
  },
  "message": "Project updated successfully",
  "success": true
}
```

---

### DELETE `/projects/:projectId`
**Purpose:** Delete project  
**Auth Required:** Yes  
**Role Required:** Admin only

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {},
  "message": "Project deleted successfully",
  "success": true
}
```

**Note:** Deletes all associated tasks

---

### GET `/projects/:projectId/members`
**Purpose:** Get project members  
**Auth Required:** Yes  
**Role Required:** Admin | Project Admin | Member

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": [
    {
      "user": "ObjectId",
      "role": "admin"
    },
    {
      "user": "ObjectId",
      "role": "member"
    }
  ],
  "message": "Project Members fetched successfully",
  "success": true
}
```

---

### POST `/projects/:projectId/members`
**Purpose:** Add member to project  
**Auth Required:** Yes  
**Role Required:** Admin | Project Admin

**Request Body:**
```json
{
  "userId": "ObjectId (required)",
  "role": "project_admin | member (required)"
}
```

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    // Updated project with populated members
  },
  "message": "Member added",
  "success": true
}
```

---

### POST `/projects/:projectId/members/remove`
**Purpose:** Remove member from project  
**Auth Required:** Yes  
**Role Required:** Admin | Project Admin

**Request Body:**
```json
{
  "userId": "ObjectId (required)"
}
```

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    // Updated project object
  },
  "message": "Member removed successfully",
  "success": true
}
```

---

### PATCH `/projects/:projectId/members`
**Purpose:** Change member role  
**Auth Required:** Yes  
**Role Required:** Admin only

**Request Body:**
```json
{
  "userId": "ObjectId (required)",
  "newRole": "project_admin | member (required)"
}
```

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    // Updated project object
  },
  "message": "Member role changed successfully",
  "success": true
}
```

---

## ✅ Task Endpoints

### POST `/tasks/project/:projectId`
**Purpose:** Create new task  
**Auth Required:** Yes  
**Role Required:** Admin | Project Admin

**Request Body:**
```json
{
  "title": "string (required)",
  "description": "string (required)",
  "dueDate": "ISO8601 date (required, must be in future)",
  "status": "pending | in-progress | completed (optional, default: pending)",
  "priority": "low | medium | high (optional, default: medium)",
  "assignedTo": ["userId1", "userId2"] (optional, must be project members)
}
```

**Success Response (201):**
```json
{
  "statusCode": 201,
  "data": {
    "_id": "ObjectId",
    "title": "Design Homepage",
    "description": "Create mockup for new homepage",
    "status": "pending",
    "priority": "high",
    "dueDate": "2026-02-10T00:00:00.000Z",
    "createdBy": "ObjectId",
    "project": "ObjectId",
    "assignedTo": ["userId1"],
    "createdAt": "2026-02-03T10:00:00.000Z",
    "updatedAt": "2026-02-03T10:00:00.000Z"
  },
  "message": "Task created and linked to project successfully",
  "success": true
}
```

---

### GET `/tasks/project/:projectId?status=<status>&priority=<priority>&page=<page>&limit=<limit>`
**Purpose:** Get all tasks for a project  
**Auth Required:** Yes  
**Role Required:** Admin | Project Admin | Member

**Query Parameters (all optional):**
- `status`: "pending" | "in-progress" | "completed"
- `priority`: "low" | "medium" | "high"
- `page`: number (default: 1)
- `limit`: number (default: 10)

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    "tasks": [
      {
        "_id": "ObjectId",
        "title": "Design Homepage",
        "description": "Create mockup for new homepage",
        "status": "in-progress",
        "priority": "high",
        "dueDate": "2026-02-10T00:00:00.000Z",
        "project": "ObjectId",
        "assignedTo": [
          {
            "_id": "ObjectId",
            "fullName": "John Doe",
            "username": "johndoe",
            "email": "john@example.com"
          }
        ],
        "createdBy": "ObjectId",
        "createdAt": "2026-02-03T10:00:00.000Z",
        "updatedAt": "2026-02-03T10:00:00.000Z"
      }
    ],
    "totalPages": 5,
    "currentPage": 1,
    "totalTasks": 42
  },
  "message": "Tasks fetched successfully",
  "success": true
}
```

---

### GET `/tasks/:taskId`
**Purpose:** Get task details  
**Auth Required:** Yes  
**Role Required:** Admin | Member (if assigned or created)

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    "_id": "ObjectId",
    "title": "Design Homepage",
    "description": "Create mockup for new homepage",
    "status": "in-progress",
    "priority": "high",
    "dueDate": "2026-02-10T00:00:00.000Z",
    "project": "ObjectId",
    "assignedTo": [
      {
        "_id": "ObjectId",
        "fullName": "John Doe",
        "username": "johndoe",
        "email": "john@example.com"
      }
    ],
    "createdBy": {
      "_id": "ObjectId",
      "fullName": "Jane Smith",
      "username": "janesmith",
      "email": "jane@example.com"
    },
    "createdAt": "2026-02-03T10:00:00.000Z",
    "updatedAt": "2026-02-03T10:00:00.000Z"
  },
  "message": "Task fetched successfully",
  "success": true
}
```

---

### PATCH `/tasks/:taskId`
**Purpose:** Update task  
**Auth Required:** Yes  
**Role Required:** Admin | Member (if assigned or created)

**Request Body (all fields optional):**
```json
{
  "title": "string",
  "description": "string",
  "status": "pending | in-progress | completed",
  "priority": "low | medium | high",
  "dueDate": "ISO8601 date",
  "assignedTo": ["userId1", "userId2"] (must be project members)
}
```

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {
    // Updated task object
  },
  "message": "Task updated successfully",
  "success": true
}
```

---

### DELETE `/tasks/:taskId`
**Purpose:** Delete task  
**Auth Required:** Yes  
**Role Required:** Admin only

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": {},
  "message": "Task deleted and project synced",
  "success": true
}
```

---

### GET `/tasks/:taskId/members`
**Purpose:** Get task assigned members  
**Auth Required:** Yes  
**Role Required:** Admin | Member (if assigned or created)

**Success Response (200):**
```json
{
  "statusCode": 200,
  "data": [
    {
      "_id": "ObjectId",
      "fullName": "John Doe",
      "username": "johndoe",
      "email": "john@example.com"
    }
  ],
  "message": "Task members fetched successfully",
  "success": true
}
```

---

## 📊 Data Models

### User Model
```typescript
{
  _id: ObjectId,
  username: string,        // 3-30 chars, unique, lowercase
  email: string,          // unique, lowercase
  fullName: string,       // 2-50 chars
  isEmailVerified: boolean, // default: false
  createdAt: Date,
  updatedAt: Date
}
```

### Project Model
```typescript
{
  _id: ObjectId,
  title: string,
  description: string,
  dueDate: Date,
  status: "pending" | "in-progress" | "completed",
  priority: "low" | "medium" | "high",
  createdBy: ObjectId (User),
  tasks: ObjectId[] (Task),
  members: [
    {
      user: ObjectId (User),
      role: "admin" | "project_admin" | "member"
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

### Task Model
```typescript
{
  _id: ObjectId,
  title: string,
  description: string,
  status: "pending" | "in-progress" | "completed",
  priority: "low" | "medium" | "high",
  dueDate: Date,
  createdBy: ObjectId (User),
  project: ObjectId (Project),
  assignedTo: ObjectId[] (User),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 👥 User Roles

### Role Hierarchy
1. **Admin** (`admin`)
   - Project creator
   - Full control over project
   - Can delete project
   - Can change member roles
   - Can add/remove members
   - Can create/edit/delete tasks

2. **Project Admin** (`project_admin`)
   - Can edit project details
   - Can add/remove members (except changing roles)
   - Can create/edit tasks
   - Cannot delete project
   - Cannot change member roles

3. **Member** (`member`)
   - Can view project and tasks
   - Can edit assigned tasks
   - Cannot edit project details
   - Cannot manage members
   - Cannot create tasks

### Permission Matrix

| Action | Admin | Project Admin | Member |
|--------|-------|---------------|--------|
| View Project | ✓ | ✓ | ✓ |
| Edit Project | ✓ | ✓ | ✗ |
| Delete Project | ✓ | ✗ | ✗ |
| Add Members | ✓ | ✓ | ✗ |
| Remove Members | ✓ | ✓ | ✗ |
| Change Member Roles | ✓ | ✗ | ✗ |
| View Tasks | ✓ | ✓ | ✓ |
| Create Task | ✓ | ✓ | ✗ |
| Edit Own/Assigned Task | ✓ | ✓ | ✓ |
| Delete Task | ✓ | ✗ | ✗ |

---

## ❌ Error Codes

### Standard Error Response
```json
{
  "statusCode": number,
  "data": null,
  "message": "string",
  "errors": [
    { "field": "error message" }
  ],
  "success": false
}
```

### Common Error Status Codes

| Code | Meaning | Action |
|------|---------|--------|
| **400** | Bad Request | Display error message, highlight invalid fields |
| **401** | Unauthorized | Attempt token refresh, redirect to login if fails |
| **403** | Forbidden | Display permission error, disable restricted features |
| **404** | Not Found | Show "not found" message, redirect to safe page |
| **422** | Validation Error | Display field-specific errors from errors array |
| **500** | Server Error | Show generic error, log to console, offer retry |

### Example Error Responses

**400 - Validation Error:**
```json
{
  "statusCode": 422,
  "data": null,
  "message": "Received data is invalid",
  "errors": [
    { "username": "Username must be between 3 and 30 characters long" },
    { "email": "Invalid email format" }
  ],
  "success": false
}
```

**401 - Unauthorized:**
```json
{
  "statusCode": 401,
  "data": null,
  "message": "Unauthorized",
  "errors": [],
  "success": false
}
```

**403 - Forbidden:**
```json
{
  "statusCode": 403,
  "data": null,
  "message": "Access denied. Requires one of: admin, project_admin",
  "errors": [],
  "success": false
}
```

---

## 🔧 Implementation Notes

### Authentication
- Tokens are stored in httpOnly cookies automatically
- Access Token: 15 minutes expiry
- Refresh Token: 7 days expiry
- Always set `withCredentials: true` in Axios config

### Date Handling
- All dates must be in ISO 8601 format
- Due dates must be in the future
- Use JavaScript `new Date().toISOString()` for formatting

### Pagination
- Default page size: 10 items
- Page numbers start at 1
- Always check `totalPages` to know if more data exists

### Task Assignment
- **CRITICAL:** Only project members can be assigned to tasks
- Validate user is a project member before assignment
- Backend will return 400 error if non-member is assigned

### Role-Based Access
- Always check user role before showing/hiding UI elements
- Backend enforces all permissions - frontend is for UX only
- Display appropriate error messages when permission denied

---

## 📝 Best Practices

1. **Error Handling**
   - Always implement try-catch blocks
   - Display user-friendly error messages
   - Log errors to console for debugging

2. **Loading States**
   - Show loading indicators during API calls
   - Disable forms during submission
   - Provide feedback on success/failure

3. **Data Validation**
   - Validate on client-side before API call
   - Don't rely solely on backend validation
   - Show real-time validation feedback

4. **Token Management**
   - Implement automatic token refresh
   - Redirect to login on refresh failure
   - Clear user state on logout

5. **Caching Strategy**
   - Cache project and task lists
   - Invalidate cache on create/update/delete
   - Refresh data periodically

---

**Document Version:** 1.0  
**Last Updated:** February 3, 2026  
**For Questions:** Contact Backend Team
