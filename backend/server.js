const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
].filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
}));
app.use(express.json());

// Database Connection
let mongoServerInstance = null;
const useInMemoryDb = process.env.USE_IN_MEMORY_DB === 'true';

const isPlaceholderMongoUri = (uri = '') =>
  !uri ||
  uri.includes('username:password') ||
  uri.includes('your-mongodb-uri') ||
  uri.includes('<db_password>');

const connectDB = async () => {
  const configuredUri = process.env.MONGODB_URI;
  const isProduction = process.env.NODE_ENV === 'production';

  if (useInMemoryDb && isProduction) {
    throw new Error('USE_IN_MEMORY_DB cannot be enabled in production');
  }

  if (!useInMemoryDb && isPlaceholderMongoUri(configuredUri)) {
    throw new Error('MONGODB_URI must be set to a real database connection string');
  }

  let uri = configuredUri;
  if (useInMemoryDb) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongoServerInstance = await MongoMemoryServer.create();
    uri = mongoServerInstance.getUri();
    console.log(`Using in-memory MongoDB at ${uri}`);
  }

  await mongoose.connect(uri);
  console.log('✅ Connected to MongoDB');
};

// ========== SCHEMAS & MODELS ==========

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

// Project Schema
const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, enum: ['Admin', 'Member'], default: 'Member' },
    joinedAt: { type: Date, default: Date.now },
  }],
  status: { type: String, enum: ['Active', 'On Hold', 'Completed'], default: 'Active' },
  startDate: { type: Date },
  endDate: { type: Date },
  color: { type: String, default: '#3B82F6' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Project = mongoose.model('Project', projectSchema);

// Task Schema
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['Todo', 'In Progress', 'In Review', 'Done'], default: 'Todo' },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  dueDate: { type: Date },
  estimatedHours: { type: Number },
  actualHours: { type: Number, default: 0 },
  dependencies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
  checklist: [{
    item: String,
    completed: { type: Boolean, default: false },
  }],
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: String,
    createdAt: { type: Date, default: Date.now },
  }],
  attachments: [String],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Task = mongoose.model('Task', taskSchema);

// ========== MIDDLEWARE ==========

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Access token required' });

  jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret', (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

const checkProjectAccess = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const isMember = project.members.some(m => m.user.toString() === req.user.id) || 
                     project.owner.toString() === req.user.id;
    if (!isMember) return res.status(403).json({ error: 'Access denied' });

    req.project = project;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const checkAdminRole = (req, res, next) => {
  const memberRole = req.project.members.find(m => m.user.toString() === req.user.id)?.role;
  const isAdmin = req.project.owner.toString() === req.user.id || memberRole === 'Admin';

  if (!isAdmin) return res.status(403).json({ error: 'Admin access required' });
  next();
};

// ========== AUTH ROUTES ==========

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const user = new User({ name, email, password });
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '30d' });

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '30d' });

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// ========== PROJECT ROUTES ==========

app.post('/api/projects', authenticateToken, async (req, res) => {
  try {
    const { name, description, startDate, endDate } = req.body;

    if (!name) return res.status(400).json({ error: 'Project name required' });

    const project = new Project({
      name,
      description,
      owner: req.user.id,
      startDate,
      endDate,
      members: [{ user: req.user.id, role: 'Admin' }],
    });

    await project.save();
    await project.populate(['owner', 'members.user']);

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create project' });
  }
});

app.get('/api/projects', authenticateToken, async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user.id },
        { 'members.user': req.user.id },
      ],
    }).populate(['owner', 'members.user']);

    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

app.get('/api/projects/:projectId', authenticateToken, checkProjectAccess, async (req, res) => {
  try {
    const projectWithStats = await req.project.populate(['owner', 'members.user']);
    const tasks = await Task.find({ project: req.project._id });

    const stats = {
      totalTasks: tasks.length,
      completedTasks: tasks.filter(t => t.status === 'Done').length,
      inProgressTasks: tasks.filter(t => t.status === 'In Progress').length,
      overdueTasks: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Done').length,
      totalHours: tasks.reduce((sum, t) => sum + (t.actualHours || 0), 0),
      estimatedHours: tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0),
    };

    res.json({ project: projectWithStats, stats });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

app.put('/api/projects/:projectId', authenticateToken, checkProjectAccess, checkAdminRole, async (req, res) => {
  try {
    const { name, description, status, endDate } = req.body;

    Object.assign(req.project, { name, description, status, endDate, updatedAt: new Date() });
    await req.project.save();
    await req.project.populate(['owner', 'members.user']);

    res.json(req.project);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update project' });
  }
});

app.delete('/api/projects/:projectId', authenticateToken, checkProjectAccess, checkAdminRole, async (req, res) => {
  try {
    await Task.deleteMany({ project: req.project._id });
    await Project.deleteOne({ _id: req.project._id });
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

// ========== TEAM MANAGEMENT ==========

app.post('/api/projects/:projectId/members', authenticateToken, checkProjectAccess, checkAdminRole, async (req, res) => {
  try {
    const { email, role } = req.body;

    if (!email) return res.status(400).json({ error: 'Email required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const alreadyMember = req.project.members.some(m => m.user.toString() === user._id.toString());
    if (alreadyMember) return res.status(400).json({ error: 'User already in project' });

    req.project.members.push({ user: user._id, role: role || 'Member' });
    await req.project.save();
    await req.project.populate(['owner', 'members.user']);

    res.status(201).json(req.project);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add member' });
  }
});

app.put('/api/projects/:projectId/members/:memberId', authenticateToken, checkProjectAccess, checkAdminRole, async (req, res) => {
  try {
    const { role } = req.body;
    const member = req.project.members.find(m => m.user.toString() === req.params.memberId);

    if (!member) return res.status(404).json({ error: 'Member not found' });
    member.role = role;

    await req.project.save();
    await req.project.populate(['owner', 'members.user']);

    res.json(req.project);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update member' });
  }
});

app.delete('/api/projects/:projectId/members/:memberId', authenticateToken, checkProjectAccess, checkAdminRole, async (req, res) => {
  try {
    req.project.members = req.project.members.filter(m => m.user.toString() !== req.params.memberId);
    await req.project.save();
    await req.project.populate(['owner', 'members.user']);

    res.json(req.project);
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove member' });
  }
});

// ========== TASK ROUTES ==========

app.post('/api/projects/:projectId/tasks', authenticateToken, checkProjectAccess, async (req, res) => {
  try {
    const { title, description, assignee, priority, dueDate, estimatedHours, dependencies } = req.body;

    if (!title) return res.status(400).json({ error: 'Task title required' });

    const task = new Task({
      title,
      description,
      project: req.project._id,
      assignee,
      priority,
      dueDate,
      estimatedHours,
      dependencies: dependencies || [],
      createdBy: req.user.id,
    });

    await task.save();
    await task.populate(['assignee', 'createdBy', 'dependencies']);

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

app.get('/api/projects/:projectId/tasks', authenticateToken, checkProjectAccess, async (req, res) => {
  try {
    const { status, assignee, priority } = req.query;
    const filter = { project: req.project._id };

    if (status) filter.status = status;
    if (assignee) filter.assignee = assignee;
    if (priority) filter.priority = priority;

    const tasks = await Task.find(filter)
      .populate(['assignee', 'createdBy', 'dependencies'])
      .sort({ dueDate: 1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

app.get('/api/tasks/:taskId', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId)
      .populate(['assignee', 'createdBy', 'dependencies', 'comments.user']);

    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Verify access to project
    const project = await Project.findById(task.project);
    const isMember = project.members.some(m => m.user.toString() === req.user.id) || 
                     project.owner.toString() === req.user.id;

    if (!isMember) return res.status(403).json({ error: 'Access denied' });

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

app.put('/api/tasks/:taskId', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const { title, description, status, priority, assignee, dueDate, estimatedHours, actualHours } = req.body;

    Object.assign(task, {
      title,
      description,
      status,
      priority,
      assignee,
      dueDate,
      estimatedHours,
      actualHours,
      updatedAt: new Date(),
    });

    await task.save();
    await task.populate(['assignee', 'createdBy', 'dependencies', 'comments.user']);

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

app.delete('/api/tasks/:taskId', authenticateToken, async (req, res) => {
  try {
    await Task.deleteOne({ _id: req.params.taskId });
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// ========== TASK COMMENTS ==========

app.post('/api/tasks/:taskId/comments', authenticateToken, async (req, res) => {
  try {
    const { text } = req.body;
    const task = await Task.findById(req.params.taskId);

    if (!task) return res.status(404).json({ error: 'Task not found' });

    task.comments.push({ user: req.user.id, text });
    await task.save();
    await task.populate('comments.user');

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// ========== ANALYTICS ROUTES ==========

app.get('/api/projects/:projectId/analytics', authenticateToken, checkProjectAccess, async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.project._id });

    const byStatus = {
      Todo: tasks.filter(t => t.status === 'Todo').length,
      'In Progress': tasks.filter(t => t.status === 'In Progress').length,
      'In Review': tasks.filter(t => t.status === 'In Review').length,
      Done: tasks.filter(t => t.status === 'Done').length,
    };

    const byPriority = {
      Low: tasks.filter(t => t.priority === 'Low').length,
      Medium: tasks.filter(t => t.priority === 'Medium').length,
      High: tasks.filter(t => t.priority === 'High').length,
      Critical: tasks.filter(t => t.priority === 'Critical').length,
    };

    const byAssignee = {};
    for (const task of tasks) {
      if (task.assignee) {
        const assignee = await User.findById(task.assignee);
        byAssignee[assignee.name] = (byAssignee[assignee.name] || 0) + 1;
      }
    }

    res.json({ byStatus, byPriority, byAssignee });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// ========== USER ROUTES ==========

app.get('/api/users/search', authenticateToken, async (req, res) => {
  try {
    const { query } = req.query;
    const users = await User.find({
      $or: [
        { name: new RegExp(query, 'i') },
        { email: new RegExp(query, 'i') },
      ],
    }).limit(10);

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Search failed' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// ========== HEALTH CHECK ==========

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    environment: process.env.NODE_ENV || 'development',
  });
});

// ========== ERROR HANDLER ==========

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

const frontendBuildPath = path.resolve(__dirname, '../frontend/build');
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(frontendBuildPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }

    return res.sendFile(path.join(frontendBuildPath, 'index.html'));
  });
}

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  if (mongoServerInstance) {
    mongoServerInstance.stop();
  }
  process.exit(1);
});

module.exports = app;
