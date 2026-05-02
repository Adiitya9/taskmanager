# TaskFlow - Quick Start Guide

## ⚡ 5-Minute Setup

### Option 1: Using Setup Scripts (Recommended)

**macOS/Linux:**
```bash
#!/bin/bash

# Clone repository
git clone https://github.com/yourusername/taskflow.git
cd taskflow

# Setup backend
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm start &

# Setup frontend (in new terminal)
cd ../frontend
npm install
REACT_APP_API_URL=http://localhost:5000/api npm start
```

**Windows (PowerShell):**
```powershell
# Clone repository
git clone https://github.com/yourusername/taskflow.git
cd taskflow

# Setup backend
cd backend
npm install
Copy-Item .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm start

# Setup frontend (in new PowerShell window)
cd ../frontend
npm install
$env:REACT_APP_API_URL="http://localhost:5000/api"
npm start
```

### Option 2: Manual Setup

#### Backend Setup
```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Configure MongoDB and JWT
nano .env
# Add your MongoDB URI and JWT secret

# Start the server
npm start
# Server runs on http://localhost:5000
```

#### Frontend Setup
```bash
# Navigate to frontend in a new terminal
cd frontend

# Install dependencies
npm install

# Configure API URL
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# Start the app
npm start
# App opens at http://localhost:3000
```

---

## 🔧 Configuration Files

### Backend .env
```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/taskflow
# OR MongoDB Atlas
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/taskflow?retryWrites=true&w=majority

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this

# Frontend
FRONTEND_URL=http://localhost:3000
```

### Frontend .env
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🚀 Getting Started After Setup

### 1. Create Account
1. Go to http://localhost:3000
2. Click "Sign Up"
3. Enter name, email, password
4. Click "Sign Up" button

### 2. Create First Project
1. Click "+ New Project"
2. Enter project name: "My First Project"
3. Add description
4. Click "Create"

### 3. Add Team Member
1. Click "Manage Team"
2. Enter team member email
3. Select role (Member or Admin)
4. Click "Add Member"

### 4. Create First Task
1. Click "+ Add New Task"
2. Fill in task details:
   - Title: "Setup complete"
   - Priority: Medium
   - Due date: Set for tomorrow
3. Click "Create Task"

### 5. Update Task Status
1. Click "Change Status" on task
2. Select "In Progress"
3. Watch the Kanban board update

---

## 🧪 Testing the App

### Test Scenario 1: Single User Flow
```
1. Register new account
2. Create a project
3. Create 3-5 tasks with different priorities
4. Move tasks between Todo/In Progress/Done
5. Check dashboard analytics
```

### Test Scenario 2: Team Collaboration
```
1. Create project with 2+ team members
2. Assign different roles
3. Have members create and update tasks
4. Verify role-based access control
5. Check analytics with multiple assignees
```

### Test Scenario 3: Complex Workflow
```
1. Create project with 5+ tasks
2. Set different priorities
3. Set due dates
4. Assign to multiple people
5. Track time (estimated vs actual)
6. View analytics and progress
```

---

## 🔍 Troubleshooting

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000
# Kill the process
kill -9 <PID>

# OR use different port
PORT=5001 npm start
```

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017

Solutions:
1. Start MongoDB: mongod
2. Check URI in .env
3. Verify MongoDB is installed: mongod --version
4. Use MongoDB Atlas instead of local
```

### CORS Errors
```
Error: Access to XMLHttpRequest from origin 'http://localhost:3000' 
has been blocked by CORS policy

Solutions:
1. Verify FRONTEND_URL in backend .env
2. Check CORS configuration in server.js
3. Restart backend server
```

### Port 3000 Already in Use (React)
```bash
# On macOS/Linux
kill -9 $(lsof -t -i :3000)

# On Windows (PowerShell)
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# Or start on different port
PORT=3001 npm start
```

### Blank Login Page
```
1. Check browser console for errors (F12)
2. Verify API_BASE in App.jsx
3. Ensure backend is running
4. Check for CORS errors
5. Reload page (Ctrl+Shift+R)
```

---

## 📊 Default Test Users

After setup, you can create test users:

```
User 1:
Email: admin@test.com
Password: Admin123!

User 2:
Email: member@test.com
Password: Member123!

User 3:
Email: team@test.com
Password: Team123!
```

---

## 🎯 Project Structure

### Backend Files
```
backend/
├── server.js           # Express app + all routes
├── package.json        # Dependencies
└── .env                # Configuration
```

### Frontend Files
```
frontend/
├── src/
│   ├── App.jsx         # Main component + all pages
│   ├── App.css         # All styles
│   └── index.jsx       # React entry point
├── public/
│   └── index.html      # HTML template
├── package.json        # Dependencies
└── .env                # Configuration
```

---

## 🚀 Development Tips

### Hot Reload
- React automatically reloads when you change files
- Express server needs manual restart (use nodemon in dev mode)

### Debugging
```javascript
// In React, add console logs
console.log('Data:', data);

// In Express, add debug logs
console.log('Request:', req.body);
```

### Testing API Manually
```bash
# Using curl
curl -X GET http://localhost:5000/api/health

# Using Postman
1. Download Postman
2. Create requests for all endpoints
3. Test with various parameters
```

### Database Inspection
```bash
# Using MongoDB Compass
1. Download MongoDB Compass
2. Connect to MongoDB
3. Browse collections
4. View documents

# Using mongo shell
mongo
use taskflow
db.users.find()
db.projects.find()
db.tasks.find()
```

---

## 🔐 Security Checklist

Before Deployment:
- [ ] Change JWT_SECRET to strong random string
- [ ] Set NODE_ENV to production
- [ ] Configure HTTPS/SSL
- [ ] Set up database backups
- [ ] Enable database authentication
- [ ] Configure firewall rules
- [ ] Set up rate limiting
- [ ] Enable CORS for specific domains only

---

## 📱 Browser Compatibility

Tested and working on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## 🆘 Getting Help

### Common Issues and Solutions

**Issue: "Cannot find module 'express'"**
```bash
Solution: cd backend && npm install
```

**Issue: "React is not defined"**
```bash
Solution: Add import React from 'react' at top of file
```

**Issue: "TypeError: Cannot read property 'token'"**
```bash
Solution: Check API response, verify token is returned correctly
```

**Issue: "MongooseError: Cannot connect to MongoDB"**
```bash
Solution: 
1. Check MongoDB is running
2. Verify MongoDB URI in .env
3. Check database user credentials
```

---

## 🎓 Learning Resources

### Backend
- [Express.js Guide](https://expressjs.com)
- [MongoDB Docs](https://docs.mongodb.com)
- [JWT Explained](https://jwt.io/introduction)
- [Node.js API](https://nodejs.org/api)

### Frontend
- [React Tutorial](https://react.dev)
- [Recharts Docs](https://recharts.org)
- [JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

### Deployment
- [Railway Docs](https://docs.railway.app)
- [Vercel Docs](https://vercel.com/docs)
- [MongoDB Atlas](https://docs.atlas.mongodb.com)

---

## 📈 Next Steps

After getting the app running:

1. **Explore Features**
   - Create multiple projects
   - Try different task statuses
   - Experiment with analytics

2. **Customize**
   - Modify colors and styling
   - Add new task properties
   - Extend analytics

3. **Deploy**
   - Follow DEPLOYMENT.md
   - Set up MongoDB Atlas
   - Deploy to Railway

4. **Enhance**
   - Add notifications
   - Implement real-time updates
   - Create mobile app
   - Add more analytics

---

**You're all set! Happy coding! 🎉**
