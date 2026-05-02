# TaskFlow - Architecture & Database Design

## 🏗️ System Architecture

### Three-Tier Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                    │
│              (React Frontend - Port 3000)                │
│  ┌──────────────────────────────────────────────────┐   │
│  │ • User Interface Components                       │   │
│  │ • Authentication Pages                           │   │
│  │ • Project Dashboard                              │   │
│  │ • Task Board (Kanban)                            │   │
│  │ • Analytics Dashboard                            │   │
│  │ • Team Management Interface                      │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                            ↓ HTTP/REST
┌─────────────────────────────────────────────────────────┐
│                   APPLICATION LAYER                      │
│             (Express.js Server - Port 5000)             │
│  ┌──────────────────────────────────────────────────┐   │
│  │ • Authentication Routes                          │   │
│  │ • Project Routes & Controllers                   │   │
│  │ • Task Routes & Controllers                      │   │
│  │ • Team Management Routes                         │   │
│  │ • Analytics Routes                               │   │
│  │ • Error Handling Middleware                      │   │
│  │ • CORS & Security Middleware                     │   │
│  │ • JWT Verification Middleware                    │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                            ↓ Driver
┌─────────────────────────────────────────────────────────┐
│                     DATA LAYER                           │
│              (MongoDB - Atlas Cloud)                     │
│  ┌──────────────────────────────────────────────────┐   │
│  │ • Users Collection                               │   │
│  │ • Projects Collection                            │   │
│  │ • Tasks Collection                               │   │
│  │ • Relationships & Indexes                        │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 📊 Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,                    // Unique identifier
  name: String,                     // User's full name
  email: String (unique),           // Email address
  password: String (hashed),        // Encrypted password
  avatar: String,                   // Profile picture URL
  createdAt: Date,                  // Account creation date
}

Indexes:
- email: unique
- _id: primary
```

### Projects Collection
```javascript
{
  _id: ObjectId,
  name: String (required),          // Project name
  description: String,              // Project description
  owner: ObjectId (ref: User),      // Project owner
  members: [{                        // Team members
    user: ObjectId (ref: User),
    role: String,                   // "Admin" or "Member"
    joinedAt: Date
  }],
  status: String,                   // "Active", "On Hold", "Completed"
  startDate: Date,
  endDate: Date,
  color: String,                    // Project color
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- owner
- members.user
- _id: primary
```

### Tasks Collection
```javascript
{
  _id: ObjectId,
  title: String (required),         // Task title
  description: String,              // Task description
  project: ObjectId (ref: Project), // Associated project
  assignee: ObjectId (ref: User),   // Person assigned to task
  status: String,                   // "Todo", "In Progress", "In Review", "Done"
  priority: String,                 // "Low", "Medium", "High", "Critical"
  dueDate: Date,                    // When task is due
  estimatedHours: Number,           // Time estimated
  actualHours: Number,              // Time spent
  dependencies: [ObjectId],         // Task dependencies
  checklist: [{                     // Sub-tasks
    item: String,
    completed: Boolean
  }],
  comments: [{                      // Comments on task
    user: ObjectId (ref: User),
    text: String,
    createdAt: Date
  }],
  attachments: [String],            // File URLs
  createdBy: ObjectId (ref: User),  // Task creator
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- project
- assignee
- status
- priority
- dueDate
- _id: primary
```

---

## 🔐 Authentication Flow

### User Registration
```
1. User enters: name, email, password
   ↓
2. Validate input (email format, password strength)
   ↓
3. Check if email already exists
   ↓
4. Hash password using bcryptjs (10 rounds)
   ↓
5. Create user document in MongoDB
   ↓
6. Generate JWT token
   ↓
7. Return token + user info
   ↓
8. Client stores token in localStorage
```

### User Login
```
1. User enters: email, password
   ↓
2. Find user by email
   ↓
3. Compare password with hash
   ↓
4. Generate JWT token
   ↓
5. Return token + user info
   ↓
6. Client stores token in localStorage
```

### Protected Route Access
```
1. Client sends request with Authorization header
   Authorization: Bearer {JWT_TOKEN}
   ↓
2. Express middleware extracts token
   ↓
3. Verify token with JWT secret
   ↓
4. If valid, extract userId and attach to req.user
   ↓
5. Continue to route handler
   ↓
6. If invalid, return 403 Forbidden
```

---

## 🔄 Request/Response Flow Examples

### Creating a Project

```
CLIENT                          SERVER                      DATABASE
  │                              │                              │
  │──────POST /api/projects────>│                              │
  │  {name, description}         │                              │
  │                              │──── validate input ────>     │
  │                              │<─── validation OK ────       │
  │                              │                              │
  │                              │──── create document ────────>│
  │                              │<─── document created ───────│
  │                              │                              │
  │<─────201 Created────────────│                              │
  │  {project: {...}}            │                              │
  │                              │                              │
```

### Updating Task Status

```
CLIENT                          SERVER                      DATABASE
  │                              │                              │
  │──PUT /api/tasks/{id}────────>│                              │
  │  {status: "In Progress"}      │                              │
  │                              │──── find task ─────────────>│
  │                              │<─── task found ────────────│
  │                              │                              │
  │                              │──── update task ───────────>│
  │                              │<─── updated ────────────────│
  │                              │                              │
  │<─────200 OK─────────────────│                              │
  │  {updated task}              │                              │
  │                              │                              │
```

---

## 👥 Role-Based Access Control (RBAC)

### Permission Matrix

```
┌──────────────────┬────────┬────────┐
│ Action           │ Admin  │ Member │
├──────────────────┼────────┼────────┤
│ View Project     │   ✅   │   ✅   │
│ Edit Project     │   ✅   │   ❌   │
│ Delete Project   │   ✅   │   ❌   │
│ Create Task      │   ✅   │   ✅   │
│ Edit Own Task    │   ✅   │   ✅   │
│ Edit Any Task    │   ✅   │   ❌   │
│ Delete Task      │   ✅   │   ❌   │
│ Assign Task      │   ✅   │   ❌   │
│ Manage Team      │   ✅   │   ❌   │
│ Change Roles     │   ✅   │   ❌   │
│ View Analytics   │   ✅   │   ✅   │
└──────────────────┴────────┴────────┘
```

### Access Control Implementation

```javascript
// Middleware 1: Check project membership
const checkProjectAccess = async (req, res, next) => {
  const project = await Project.findById(req.params.projectId);
  const isMember = project.members.some(m => m.user === req.user.id);
  if (!isMember) return res.status(403).json({ error: 'Access denied' });
  next();
};

// Middleware 2: Check admin role
const checkAdminRole = (req, res, next) => {
  const member = req.project.members.find(m => m.user === req.user.id);
  const isAdmin = req.project.owner === req.user.id || member?.role === 'Admin';
  if (!isAdmin) return res.status(403).json({ error: 'Admin access required' });
  next();
};

// Usage
app.put('/api/projects/:projectId', 
  authenticateToken,
  checkProjectAccess,
  checkAdminRole,
  updateProjectHandler
);
```

---

## 📊 Data Relationships

### Entity Relationship Diagram

```
┌─────────────┐                    ┌──────────────┐
│    User     │                    │   Project    │
├─────────────┤                    ├──────────────┤
│ _id         │◄───────owns────────│ owner        │
│ name        │                    │ name         │
│ email       │                    │ description  │
│ password    │                    │ status       │
└─────────────┘                    └──────────────┘
      ▲                                   │
      │                                   │
      │                                   │
      └──────────assigned───────┐         │
                                │         │
                            ┌───▼─────────▼──┐
                            │      Task      │
                            ├────────────────┤
                            │ _id            │
                            │ title          │
                            │ assignee ◄─────┼─── references User
                            │ project ◄──────┼─── references Project
                            │ status         │
                            │ priority       │
                            └────────────────┘
                                    │
                                    │
                            comments and attachments
                                    │
                                    ▼
```

---

## 🔄 Task Status Workflow

### State Transition Diagram

```
┌─────────┐
│  START  │
└────┬────┘
     │
     ▼
  ┌─────────────┐
  │    TODO     │
  │  (Default)  │
  └────┬────────┘
       │
       │ start work
       ▼
  ┌──────────────────┐
  │   IN PROGRESS    │
  │ (Team working)   │
  └────┬─────────────┘
       │
       ├─── stuck? ───────────────────┐
       │                              │
       ▼                              │
  ┌──────────────────┐                │
  │    IN REVIEW     │                │
  │  (Pending QA)    │                │
  └────┬─────────────┘                │
       │                              │
       │ approved    ┌─ feedback ────┬┘
       ▼             ▼                │
    ┌────────────────────────┐        │
    │  DONE (Completed)      │        │
    │  Task Finished         │        │
    └────────────────────────┘        │
                                      │
         re-open──────────────────────┘
```

---

## 🔍 Query Patterns

### Common Database Queries

#### Get All User Projects
```javascript
const projects = await Project.find({
  $or: [
    { owner: userId },
    { 'members.user': userId }
  ]
}).populate('owner members.user');
```

#### Get Project Tasks by Status
```javascript
const tasks = await Task.find({
  project: projectId,
  status: 'In Progress'
}).populate('assignee createdBy dependencies');
```

#### Count Tasks by Priority
```javascript
const stats = await Task.aggregate([
  { $match: { project: projectId } },
  { $group: { 
      _id: '$priority', 
      count: { $sum: 1 } 
    } 
  }
]);
```

#### Find Overdue Tasks
```javascript
const overdue = await Task.find({
  project: projectId,
  dueDate: { $lt: new Date() },
  status: { $ne: 'Done' }
}).populate('assignee');
```

---

## 🚀 Scalability Considerations

### Current Implementation
- Single Express server
- Direct MongoDB connection
- In-memory caching (handled by MongoDB)
- No load balancing

### For Scaling to Enterprise
```
├── Load Balancing
│   └── Multiple Express instances behind load balancer
│
├── Caching Layer
│   └── Redis for frequently accessed data
│
├── Database Optimization
│   ├── Read replicas
│   ├── Connection pooling
│   └── Query optimization
│
├── Monitoring
│   ├── Application metrics
│   ├── Database performance
│   └── Error tracking
│
└── Async Processing
    └── Message queues for heavy operations
```

---

## 🔒 Security Architecture

### Layers of Security

```
User Input
    ↓
Input Validation (server-side)
    ↓
Authentication (JWT)
    ↓
Authorization (Role-based)
    ↓
Database (encrypted connection)
    ↓
Response Filtering (sensitive data removal)
    ↓
User
```

### Security Middleware Stack

```javascript
app.use(cors({origin: process.env.FRONTEND_URL}));  // CORS protection
app.use(express.json());                             // Body parsing
app.use(authenticateToken);                          // JWT verification
app.use(checkProjectAccess);                         // Resource access
app.use(checkAdminRole);                             // Role verification
```

---

## 📈 API Versioning & Evolution

### Current Version: v1
```
Endpoints: /api/v1/*
Format: RESTful JSON
Authentication: Bearer JWT
Response: JSON with status codes
```

### Future Versions Ready
```
v2 Features:
- Nested resource routes
- GraphQL support
- Pagination standardization
- Rate limiting
- API key authentication
- Webhook support
```

---

## 🧪 Testing Architecture

### Test Pyramid

```
       ╱ E2E Tests
      ╱ (Selenium, Cypress)
     ╱   5% of tests
    ╱
   ╱─────────────────────
  ╱  Integration Tests
 ╱   (API routes, DB)
╱     30% of tests
╱─────────────────────
  Unit Tests
  (Functions, helpers)
  65% of tests
─────────────────────
```

### Test Coverage Areas
- Authentication flows
- Authorization checks
- CRUD operations
- Data validation
- Error handling
- Analytics calculations

---

## 📱 Frontend Architecture

### Component Hierarchy

```
App (Root)
├── AuthProvider (Context)
│   └── AuthContext
│
├── LoginPage
│   ├── LoginForm
│   └── SignupForm
│
├── MainApp
│   ├── Header
│   │   ├── Navigation
│   │   └── UserMenu
│   │
│   ├── ProjectsPage
│   │   ├── ProjectCard (×n)
│   │   └── CreateProjectModal
│   │
│   └── DashboardPage
│       ├── StatsCards
│       ├── Analytics
│       │   ├── PieChart
│       │   └── BarChart
│       ├── TaskBoard
│       │   ├── TaskColumn (×3)
│       │   └── TaskCard (×n)
│       ├── CreateTaskModal
│       └── TeamManagementModal
```

### State Management Flow

```
User Action
    ↓
Event Handler
    ↓
API Call
    ↓
Response
    ↓
Update State (useState)
    ↓
Re-render Component
    ↓
UI Update
```

---

## 🌐 Deployment Architecture

### Development Environment
```
localhost:3000 (Frontend)
    ↓ 
    └─────HTTP────→ localhost:5000 (Backend)
                        ↓
                    localhost:27017 (MongoDB)
```

### Production Environment (Railway)
```
vercel.com/frontend (Frontend)
    ↓
    └─────HTTPS───→ railway.app/backend (Backend)
                        ↓
                    MongoDB Atlas (Database)
```

---

## 📊 Performance Metrics

### Target Performance
- Page load: < 2 seconds
- API response: < 200ms
- Database query: < 50ms
- Search: < 500ms

### Optimization Techniques
- Database indexing
- Query optimization
- Lazy loading components
- Efficient re-renders
- Minified assets
- Gzip compression

---

**This architecture ensures scalability, security, and maintainability for TaskFlow!**
