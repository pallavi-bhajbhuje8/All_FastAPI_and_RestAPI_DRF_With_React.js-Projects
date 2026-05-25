# Project Nexus - Enhanced Full Stack Application
## Frontend & Backend Integration Guide

### 🎨 Design System Overview

#### Color Palette - Classic & Sophisticated
- **Primary Navy**: `#1a2f52` to `#5a7bc4` - Professional foundation
- **Accent Gold**: `#b8860b` to `#f0ad4e` - Elegant highlights  
- **Forest Green**: `#2d8a50` - Success states
- **Burnt Orange**: `#d97706` - Warnings
- **Slate Gray**: `#374151` - Secondary elements

#### Key Design Files
- `/src/styles/design-system.css` - Complete CSS design tokens
- `/src/index.css` - Imported design system globally
- Classic button, card, and form styles available

---

## 🔌 Backend API Endpoints

### Authentication (`/api/auth/`)
```
POST   /register/        - User registration
POST   /login/          - User login (email/password)
POST   /token/refresh/  - Refresh access token
GET    /profile/        - Get current user profile
PATCH  /profile/        - Update user profile
POST   /change-password/- Change password
GET    /verify-token/   - Verify token validity
```

### Workspaces (`/api/workspaces/`)
```
GET    /                 - List all workspaces
POST   /                 - Create workspace
GET    /{id}/           - Get workspace details
PATCH  /{id}/           - Update workspace
DELETE /{id}/           - Delete workspace
GET    /{id}/members/   - Get workspace members
POST   /{id}/add-member/ - Add member
POST   /{id}/remove-member/ - Remove member
```

### Projects (`/api/projects/`)
```
GET    /                 - List all projects
POST   /                 - Create project
GET    /{id}/           - Get project details
PATCH  /{id}/           - Update project
DELETE /{id}/           - Delete project
```

### Tasks (`/api/tasks/`)
```
GET    /                 - List all tasks
POST   /                 - Create task
GET    /{id}/           - Get task details
PATCH  /{id}/           - Update task
DELETE /{id}/           - Delete task
POST   /{id}/comments/  - Add comment
POST   /{id}/attachments/ - Upload attachment
```

### Task Boards (`/api/taskboards/`)
```
GET    /                 - List boards
POST   /                 - Create board
PATCH  /{id}/           - Update board
```

### Analytics (`/api/analytics/`)
```
GET    /dashboard/      - Get dashboard analytics
GET    /time-tracking/  - Get time tracking data
```

### Notifications (`/api/notifications/`)
```
GET    /                 - List notifications
PATCH  /{id}/           - Mark as read
POST   /mark-all-read/  - Mark all as read
DELETE /{id}/           - Delete notification
```

### Chat (`/api/chat/`)
```
GET    /channels/       - List channels
POST   /channels/       - Create channel
GET    /channels/{id}/messages/ - Get messages
POST   /channels/{id}/messages/ - Send message
```

---

## 📦 Frontend API Integration

### Main API Client Files

#### `/src/api/axios.js`
- Configured axios instance with base URL
- Request interceptor for JWT tokens
- Response interceptor for token refresh
- Automatic logout on 401 Unauthorized

#### `/src/api/auth.js`
- Login/Register functions
- Profile management
- Token verification

#### `/src/api/index.js` (NEW)
Comprehensive API clients:
- `workspacesAPI` - Workspace CRUD and members
- `projectsAPI` - Project management
- `tasksAPI` - Task CRUD, comments, attachments
- `analyticsAPI` - Dashboard and time tracking
- `notificationsAPI` - Notification management
- `chatAPI` - Channel and message operations

---

## 🗂️ Redux Store Architecture

### Store Files Located in `/src/store/`

#### `authSlice.js`
State:
- `user` - Current authenticated user
- `isAuthenticated` - Auth status
- `loading` - Loading state
- `error` - Error messages

Actions:
- `loginUser()` - Login async thunk
- `registerUser()` - Register async thunk
- `getProfile()` - Fetch user profile
- `updateProfile()` - Update user profile
- `logout()` - Clear auth state

#### `workspaceSlice.js`
State:
- `workspaces` - List of workspaces
- `currentWorkspace` - Active workspace
- `loading` - Loading state
- `error` - Error messages
- `totalCount` - Total workspace count

Actions:
- `fetchWorkspaces()` - Get all workspaces
- `fetchWorkspaceById()` - Get specific workspace
- `createWorkspace()` - Create new workspace
- `updateWorkspace()` - Update workspace
- `deleteWorkspace()` - Delete workspace

#### `projectSlice.js`, `taskSlice.js`, etc.
Similar patterns with appropriate actions for each domain

---

## 📄 Component Structure

### Components Organized By Feature

#### `/src/components/common/`
- `Button.jsx` - Styled button component
- `Input.jsx` - Form input with validation
- `Badge.jsx` - Status badges
- `Avatar.jsx` - User avatars
- `Modal.jsx` - Modal dialogs
- `Loading.jsx` - Loading spinner

#### `/src/components/layout/`
- `Layout.jsx` - Main application layout
- `Navigation.jsx` - Navbar/sidebar
- `Sidebar.jsx` - Project navigation

#### `/src/components/tasks/`
- `CreateTaskModal.jsx` - Task creation form
- `TaskCard.jsx` - Individual task display
- `TaskDetail.jsx` - Task details view

#### `/src/components/kanban/`
- `BoardColumn.jsx` - Kanban column
- `TaskCard.jsx` - Draggable task card

---

## 🎯 Page Routes

### Authentication Routes (`/auth/`)
- `/login` - Login page
- `/register` - Registration page
- `/forgot-password` - Password reset

### Main Routes (Protected)
- `/dashboard` - Dashboard with metrics
- `/workspaces` - Workspace list/management
- `/projects` - Project list/management
- `/board` - Kanban board view
- `/tasks` - Task list view
- `/chat` - Chat/messaging interface
- `/analytics` - Analytics & reporting

---

## 🚀 Usage Examples

### Dispatching Actions
```javascript
import { loginUser } from '@store/authSlice';

// In component
const dispatch = useDispatch();
await dispatch(loginUser({ email: 'user@example.com', password: 'pass' }));
```

### Using API Clients
```javascript
import { workspacesAPI, tasksAPI } from '@api/index';

// Get all workspaces
const workspaces = await workspacesAPI.getAll();

// Create task with comment
const task = await tasksAPI.create(taskData);
await tasksAPI.addComment(task.id, 'Task comment');
```

### Selecting State
```javascript
const { user, isAuthenticated } = useSelector(state => state.auth);
const { currentWorkspace, workspaces } = useSelector(state => state.workspace);
```

---

## 🔒 Authentication Flow

1. User submits login credentials
2. Backend validates and returns `access` + `refresh` tokens
3. Tokens stored in localStorage
4. Axios automatically adds token to request headers
5. On 401 response, refresh token is used to get new access token
6. If refresh fails, user is logged out and redirected to login

---

## 🎨 CSS Classes & Utilities

### Main Classes (from design-system.css)
```css
/* Cards */
.card                 - Standard card with shadow
.card-elevated        - Elevated card with larger shadow
.card-outlined        - Outlined card variant

/* Buttons */
.btn                  - Base button
.btn-primary          - Primary action button
.btn-secondary        - Secondary action button
.btn-accent           - Gold accent button
.btn-ghost            - Transparent button
.btn-sm, .btn-lg      - Size variants
.btn-full             - Full width button

/* Typography */
h1, .heading-1        - Large heading (5xl)
h2, .heading-2        - Section heading (4xl)
h3, .heading-3        - Subsection heading (3xl)
.text-sm, .text-xs    - Small text variants

/* Colors */
.text-primary         - Primary color text
.text-secondary       - Secondary color text
.text-accent          - Gold accent text
.bg-primary           - Primary gradient background
.bg-secondary         - Secondary background

/* Layout */
.flex, .flex-col      - Flexbox utilities
.grid, .grid-cols-*   - Grid layout
.gap-1 to .gap-6      - Gap spacing
.p-2 to .p-6          - Padding
.m-2 to .m-4          - Margin
.rounded*             - Border radius

/* Effects */
.shadow-sm/md/lg      - Box shadows
.transition           - Smooth transitions
.opacity-50/75        - Opacity utilities
```

---

## 📊 State Management Flow

```
User Action
    ↓
Dispatch Thunk (API Call)
    ↓
Backend Request
    ↓
Response → Redux Action
    ↓
State Updated
    ↓
Component Re-render
```

---

## 🔄 Data Flow Example: Creating a Task

1. **User clicks** "Create Task" button
2. **Component** renders modal with form
3. **Form submit** calls `dispatch(createTask(formData))`
4. **Thunk** sends POST to `/api/tasks/`
5. **Backend** validates and creates task
6. **Response** returns task object
7. **Reducer** adds task to state.tasks array
8. **Component** closes modal and updates UI

---

## 🛠️ Development Workflow

### Starting Development
```bash
# Backend
cd backend
python manage.py runserver

# Frontend
cd frontend
npm run dev
```

### Adding New Feature
1. Create API endpoints in Django
2. Create API client in `/src/api/`
3. Create Redux slice in `/src/store/`
4. Create component using selector + dispatch
5. Style using design-system CSS classes

### API Documentation
- Auto-generated Swagger: `/api/docs/`
- ReDoc: `/api/redoc/`

---

## 🎯 Key Features Implemented

✅ JWT Authentication with Token Refresh
✅ Multi-workspace support
✅ Project management
✅ Kanban task board
✅ Real-time notifications
✅ Team chat
✅ Analytics dashboard
✅ Time tracking
✅ File attachments
✅ Activity history
✅ User profiles
✅ Responsive design
✅ Dark mode support (optional)
✅ Comprehensive error handling
✅ Loading states
✅ Toast notifications

---

## 📝 Next Steps

1. **Backend Enhancements**
   - Add more validation rules
   - Implement WebSocket for real-time updates
   - Add caching for performance
   - Create background tasks with Celery

2. **Frontend Enhancements**
   - Add animations for page transitions
   - Implement infinite scroll for lists
   - Add filters and advanced search
   - Create dashboard customization
   - Add export features (PDF, CSV)

3. **Testing**
   - Write unit tests for components
   - Create API integration tests
   - Add end-to-end tests

4. **Deployment**
   - Configure production settings
   - Set up CI/CD pipeline
   - Configure static file serving
   - Set up monitoring and logging

---

Generated: 2026-05-24
