# 🚀 TaskFlow - Collaborative Project Management System

A modern, full-stack project management application with real-time collaboration, role-based access control, and advanced task tracking.

## ✨ Key Features

### 🔐 Authentication & Authorization
- Secure signup/login with JWT tokens
- Password hashing with bcryptjs
- Role-based access control (Admin/Member)
- Protected API routes

### 📊 Project Management
- Create and manage multiple projects
- Team member management with role assignment
- Project status tracking (Active/On Hold/Completed)
- Project timeline and progress visualization

### ✅ Task Management
- Create, assign, and track tasks
- Multiple task statuses (Todo, In Progress, In Review, Done)
- Priority levels (Low, Medium, High, Critical)
- Task dependencies and relationships
- Estimated vs actual time tracking
- Checklists and comments on tasks

### 📈 Dashboard & Analytics
- Real-time project statistics
- Task distribution by status (Pie chart)
- Task distribution by priority (Bar chart)
- Team workload visualization
- Overdue task tracking
- Project progress metrics

### 👥 Team Collaboration
- Add team members to projects
- Assign role-based permissions
- Task assignment and tracking
- Comments and discussions on tasks
- Real-time team member list

### 🎯 Unique Features
- Task dependency tracking
- Time tracking (estimated vs actual hours)
- Advanced analytics dashboard
- Team workload distribution
- Overdue task alerts
- Multi-status task board (Kanban-style)

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin requests

### Frontend
- **React 18** - UI library
- **Recharts** - Data visualization
- **CSS3** - Styling with Tailwind-inspired utilities
- **JavaScript (ES6+)** - Modern JavaScript

## 📋 Project Structure

```
taskflow/
├── package.json           # Root deploy scripts
├── railway.json           # Railway build/start config
├── backend/
│   ├── server.js           # Express server setup
│   ├── package.json        # Dependencies
│   └── .env.example        # Environment template
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Main React component
│   │   ├── App.css        # Styles
│   │   └── index.jsx      # Entry point
│   └── package.json       # Dependencies
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. **Clone and navigate to backend**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create `.env` file**
```bash
cp .env.example .env
```

4. **Configure environment variables**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/taskflow
JWT_SECRET=your_super_secret_key
FRONTEND_URL=http://localhost:3000
```

5. **Start the server**
```bash
npm start
# or for development with auto-reload
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create `.env` file**
```bash
cat > .env << EOF
REACT_APP_API_URL=http://localhost:5000/api
EOF
```

4. **Start the development server**
```bash
npm start
```

The frontend will open at `http://localhost:3000`

### Production Build Flow

From the project root:

```bash
npm install
npm run build
npm start
```

The root scripts install both apps, build the React frontend, and let the Express backend serve the compiled frontend in production.

## 📚 API Documentation

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

### Project Endpoints

#### Get All Projects
```http
GET /api/projects
Authorization: Bearer {token}
```

#### Create Project
```http
POST /api/projects
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Q4 Roadmap",
  "description": "Q4 development roadmap",
  "startDate": "2024-01-01",
  "endDate": "2024-03-31"
}
```

#### Get Project Details
```http
GET /api/projects/{projectId}
Authorization: Bearer {token}
```

#### Update Project
```http
PUT /api/projects/{projectId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Updated Name",
  "status": "Active",
  "endDate": "2024-03-31"
}
```

### Task Endpoints

#### Create Task
```http
POST /api/projects/{projectId}/tasks
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Implement authentication",
  "description": "Add JWT authentication",
  "priority": "High",
  "dueDate": "2024-02-15",
  "estimatedHours": 8,
  "assignee": "userId"
}
```

#### Get Tasks
```http
GET /api/projects/{projectId}/tasks?status=In%20Progress
Authorization: Bearer {token}
```

#### Update Task Status
```http
PUT /api/tasks/{taskId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "In Progress",
  "actualHours": 4
}
```

### Team Management

#### Add Team Member
```http
POST /api/projects/{projectId}/members
Authorization: Bearer {token}
Content-Type: application/json

{
  "email": "member@example.com",
  "role": "Member"
}
```

#### Update Member Role
```http
PUT /api/projects/{projectId}/members/{memberId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "role": "Admin"
}
```

#### Remove Member
```http
DELETE /api/projects/{projectId}/members/{memberId}
Authorization: Bearer {token}
```

## 🔐 Role-Based Access Control

### Admin
- ✅ Create projects
- ✅ Add/remove team members
- ✅ Change member roles
- ✅ Edit project settings
- ✅ Delete projects
- ✅ Create and manage tasks

### Member
- ✅ View project details
- ✅ Create tasks
- ✅ Update assigned tasks
- ✅ Add comments on tasks
- ❌ Manage team members
- ❌ Delete projects

## 📱 User Interface

### Dashboard
- Project overview with key metrics
- Task distribution charts
- Team member list
- Real-time status updates

### Project Management
- Create new projects
- View team members
- Manage member roles
- Project settings

### Task Board
- Kanban-style task organization
- Drag-and-drop status updates
- Priority color coding
- Task assignment tracking

### Analytics
- Task status distribution (Pie chart)
- Priority breakdown (Bar chart)
- Team workload analysis
- Progress tracking

## 🚀 Deployment to Railway

### Prerequisites
- Railway account (https://railway.app)
- GitHub repository
- MongoDB Atlas account

### Steps

1. **Prepare Your Repository**
```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Connect to Railway**
- Go to https://railway.app
- Click "New Project"
- Select "GitHub Repo"
- Authorize and select your repository

3. **Configure Environment Variables**
- In Railway dashboard, go to Variables
- Add:
  - `PORT=5000`
  - `MONGODB_URI=your_mongodb_atlas_uri`
  - `JWT_SECRET=your_jwt_secret`
  - `NODE_ENV=production`
  - `FRONTEND_URL=https://your-app.up.railway.app`

4. **Set Up MongoDB**
- Create free MongoDB Atlas cluster
- Copy connection string
- Add to Railway environment variables

5. **Deploy**
- Railway uses the root `package.json` and `railway.json`
- `npm run build` compiles the frontend during deploy
- `npm start` runs the backend and serves the frontend from the same service
- Check logs for deployment status

### Deployment Checklist
- [ ] MongoDB Atlas cluster created
- [ ] Environment variables configured
- [ ] Combined Railway app deployed successfully
- [ ] CORS configured for deployed app URL
- [ ] SSL/HTTPS enabled
- [ ] Database backups configured

## 🧪 Testing

### Manual Testing Checklist

#### Authentication
- [ ] Register new account
- [ ] Login with credentials
- [ ] Logout functionality
- [ ] Token persistence

#### Projects
- [ ] Create new project
- [ ] View all projects
- [ ] Update project details
- [ ] Delete project

#### Tasks
- [ ] Create task in project
- [ ] Assign task to member
- [ ] Update task status
- [ ] Add task comments
- [ ] Track estimated vs actual hours

#### Team Management
- [ ] Add team member
- [ ] Change member role
- [ ] Remove member
- [ ] Verify role-based access

#### Analytics
- [ ] View task distribution
- [ ] Check priority breakdown
- [ ] Verify team workload

## 📊 Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  avatar: String,
  createdAt: Date
}
```

### Project Collection
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  owner: ObjectId (ref: User),
  members: [{
    user: ObjectId (ref: User),
    role: String (Admin/Member),
    joinedAt: Date
  }],
  status: String (Active/On Hold/Completed),
  startDate: Date,
  endDate: Date,
  color: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Task Collection
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  project: ObjectId (ref: Project),
  assignee: ObjectId (ref: User),
  status: String (Todo/In Progress/In Review/Done),
  priority: String (Low/Medium/High/Critical),
  dueDate: Date,
  estimatedHours: Number,
  actualHours: Number,
  dependencies: [ObjectId] (ref: Task),
  checklist: [{
    item: String,
    completed: Boolean
  }],
  comments: [{
    user: ObjectId (ref: User),
    text: String,
    createdAt: Date
  }],
  attachments: [String],
  createdBy: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Verify MongoDB URI is correct
- Check IP whitelist in MongoDB Atlas
- Ensure database user has correct permissions

### CORS Errors
- Add frontend URL to CORS whitelist
- Verify Authorization header is sent
- Check token format (Bearer {token})

### Authentication Failures
- Verify JWT_SECRET matches between backend and token generation
- Check token expiration
- Ensure password hashing is consistent

### Deployment Issues
- Check environment variables on Railway
- Review deployment logs
- Verify MongoDB connection on production

## 📝 License

MIT License - feel free to use this project for learning and development.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📧 Support

For issues, questions, or suggestions, please open an issue on GitHub.

## 🎯 Future Enhancements

- [ ] Real-time notifications
- [ ] File uploads and attachments
- [ ] Calendar view for tasks
- [ ] Time tracking integration
- [ ] Advanced search and filtering
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Dark mode support
- [ ] Webhook integrations
- [ ] API rate limiting

---

**Built with ❤️ by TaskFlow Team**
