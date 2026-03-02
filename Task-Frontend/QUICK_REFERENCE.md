# Task Manager Frontend - Quick Reference Guide

## 🚀 Quick Start

```bash
cd Task-Frontend
npm install
npm run dev
```

Open: `http://localhost:5173`

---

## 📁 Key Files Reference

### Authentication
- `src/pages/Login.jsx` - Login page
- `src/pages/Register.jsx` - Registration with username validation
- `src/pages/VerifyEmail.jsx` - Email verification handler
- `src/pages/ForgotPassword.jsx` - Password reset request
- `src/pages/ResetPassword.jsx` - Password reset with token
- `src/store/authStore.js` - Auth state management

### Project Management
- `src/pages/Dashboard.jsx` - Project dashboard
- `src/pages/ProjectDetails.jsx` - Project details with task board
- `src/components/CreateProjectForm.jsx` - Create project form
- `src/components/EditProjectForm.jsx` - Edit project form
- `src/components/ManageMembersModal.jsx` - Member management

### Task Management (CRITICAL)
- `src/components/CreateTaskForm.jsx` - **Member-only assignment**
- `src/components/EditTaskForm.jsx` - **Member-only assignment**
- `src/components/TaskList.jsx` - Task display with permissions

### Core Infrastructure
- `src/api/axios.js` - Axios with auto token refresh
- `src/hooks/usePermissions.js` - RBAC permission logic
- `src/utils/validation.js` - Form validation utilities
- `src/utils/errorHandler.js` - Error parsing utilities

---

## 🔑 RBAC Permission Matrix

| Action | Admin | Project Admin | Member |
|--------|-------|---------------|--------|
| View Project | ✓ | ✓ | ✓ |
| Edit Project | ✓ | ✓ | ✗ |
| Delete Project | ✓ | ✗ | ✗ |
| Add Members | ✓ | ✓ | ✗ |
| Remove Members | ✓ | ✓ | ✗ |
| Change Roles | ✓ | ✗ | ✗ |
| Create Task | ✓ | ✓ | ✗ |
| Edit Own/Assigned Task | ✓ | ✓ | ✓ |
| Delete Task | ✓ | ✗ | ✗ |

---

## ⚠️ CRITICAL: Task Assignment

**MUST READ**: Task assignment is restricted to project members only.

### Implementation
```javascript
// Fetch ONLY project members
const response = await api.get(`/projects/${projectId}/members`);

// Multi-select dropdown
<select multiple value={assignedTo} onChange={handleChange}>
  {projectMembers.map(member => (
    <option value={member.user._id}>
      {member.user.fullName} ({member.role})
    </option>
  ))}
</select>
```

### Why This Matters
- Backend validates all assignees are project members
- Assigning non-members returns 400 error
- Frontend prevents invalid assignments
- Uses `/projects/:projectId/members` endpoint

---

## 🎨 Component Usage

### Modal
```jsx
import Modal from './components/Modal';

<Modal isOpen={show} onClose={() => setShow(false)} title="Title">
  <YourContent />
</Modal>
```

### Toast Notifications
```javascript
import useToastStore from './store/toastStore';

const addToast = useToastStore(state => state.addToast);

addToast({
  type: 'success', // success, error, warning, info
  message: 'Action completed!',
  duration: 3000 // optional, default 3000ms
});
```

### Loading Spinner
```jsx
import LoadingSpinner from './components/LoadingSpinner';

<LoadingSpinner size="md" /> // sm, md, lg, xl
```

### Protected Route
```jsx
import ProtectedRoute from './components/ProtectedRoute';

<Route path="/dashboard" element={
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
} />
```

---

## 🔧 Utility Functions

### Validation
```javascript
import { validateForm, isValidEmail, isFutureDate } from './utils/validation';

// Validate entire form
const errors = validateForm(formData, {
  email: { required: true, email: true },
  password: { required: true, password: true },
  dueDate: { required: true, futureDate: true }
});

// Individual validators
isValidEmail('test@example.com'); // true
isFutureDate('2026-12-31'); // true
```

### Error Handling
```javascript
import { parseApiError, formatErrorForToast } from './utils/errorHandler';

try {
  await api.post('/endpoint', data);
} catch (error) {
  const { message, fieldErrors } = parseApiError(error);
  // fieldErrors = { email: 'Invalid email', ... }
  
  // For toast
  const toastMessage = formatErrorForToast(error);
}
```

### Date Formatting
```javascript
import { formatDate, formatDateForInput, getMinDate } from './utils/validation';

formatDate('2026-12-31T00:00:00Z'); // "Dec 31, 2026"
formatDateForInput('2026-12-31T00:00:00Z'); // "2026-12-31"
getMinDate(); // Tomorrow's date in YYYY-MM-DD
```

---

## 🎯 Common Tasks

### Add New Page
1. Create page component in `src/pages/`
2. Add route in `src/App.jsx`
3. Wrap in `<ProtectedRoute>` if auth required

### Add New API Endpoint
```javascript
import api from './api/axios';

// GET
const response = await api.get('/endpoint');

// POST
const response = await api.post('/endpoint', data);

// PATCH
const response = await api.patch('/endpoint/:id', data);

// DELETE
const response = await api.delete('/endpoint/:id');
```

### Check Permissions
```javascript
import usePermissions from './hooks/usePermissions';

const MyComponent = ({ project }) => {
  const permissions = usePermissions(project);
  
  if (permissions.canEditProject) {
    // Show edit button
  }
  
  if (permissions.canEditSpecificTask(task)) {
    // Show edit button for task
  }
};
```

### Add Form Validation
```javascript
const validationRules = {
  fieldName: {
    required: true,
    email: true, // for email validation
    username: true, // for username validation
    password: true, // for password validation
    futureDate: true, // for date validation
    minLength: 3,
    maxLength: 50,
    label: 'Field Name' // for error messages
  }
};

const errors = validateForm(formData, validationRules);
```

---

## 🐛 Debugging Tips

### Check Authentication
```javascript
// In browser console
localStorage.getItem('token'); // Should be null (using cookies)
document.cookie; // Should contain accessToken and refreshToken
```

### Check API Calls
```javascript
// In axios.js, add console.log
api.interceptors.request.use(config => {
  console.log('API Request:', config.method, config.url);
  return config;
});
```

### Check Permissions
```javascript
// In component
const permissions = usePermissions(project);
console.log('Permissions:', permissions);
```

---

## 📊 Status & Priority Values

### Status
- `pending` - Yellow badge
- `in-progress` - Blue badge
- `completed` - Green badge

### Priority
- `low` - Gray badge
- `medium` - Yellow badge
- `high` - Red badge

### Roles
- `admin` - Purple badge (Project Creator)
- `project_admin` - Blue badge
- `member` - Green badge

---

## 🔒 Security Checklist

- ✅ All routes protected with authentication
- ✅ Tokens stored in httpOnly cookies
- ✅ CORS enabled with credentials
- ✅ Input validation on all forms
- ✅ XSS protection (React default)
- ✅ CSRF protection (cookie-based auth)
- ✅ Role-based access control
- ✅ Automatic token refresh

---

## 📝 Environment Variables

Create `.env` file (copy from `.env.example`):

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Access in code:
```javascript
const apiUrl = import.meta.env.VITE_API_BASE_URL;
```

---

## 🚀 Build & Deploy

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Deploy
Build output is in `dist/` folder. Deploy to:
- Vercel
- Netlify
- AWS S3 + CloudFront
- Any static hosting service

---

## 📞 Support

For issues or questions:
1. Check `README.md` for detailed documentation
2. Check `IMPLEMENTATION_SUMMARY.md` for architecture details
3. Review API documentation in `API_Quick_Reference.md`
4. Check browser console for errors
5. Verify backend is running on `http://localhost:8000`

---

**Happy Coding! 🎉**
