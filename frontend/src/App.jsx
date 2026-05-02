import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './App.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ========== CONTEXT ==========
const AuthContext = React.createContext();

const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

// ========== AUTH PROVIDER ==========
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        setToken(null);
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
    }
    return data;
  };

  const login = async (email, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
    }
    return data;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ========== LOGIN PAGE ==========
function LoginPage() {
  const { login } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let result;
      if (isSignup) {
        result = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        }).then(r => r.json());
        if (result.token) {
          localStorage.setItem('token', result.token);
          window.location.href = '/';
        } else {
          setError(result.error || 'Registration failed');
        }
      } else {
        result = await login(formData.email, formData.password);
        if (result.error) setError(result.error);
      }
    } catch (err) {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">TaskFlow</h1>
        <p className="text-center text-gray-500 mb-8">Collaborative Project Management</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <input
              type="text"
              placeholder="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? 'Processing...' : isSignup ? 'Sign Up' : 'Login'}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => setIsSignup(!isSignup)}
            className="text-blue-600 font-semibold hover:underline"
          >
            {isSignup ? 'Login' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
}

// ========== MAIN APP ==========
function App() {
  const { user, token, loading, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState('projects');
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projectStats, setProjectStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [appLoading, setAppLoading] = useState(false);

  useEffect(() => {
    if (token) {
      fetchProjects();
    }
  }, [token]);

  const fetchProjects = async () => {
    setAppLoading(true);
    try {
      const res = await fetch(`${API_BASE}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setProjects(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setAppLoading(false);
    }
  };

  const fetchProjectDetails = async (projectId) => {
    setAppLoading(true);
    try {
      const [projectRes, tasksRes, analyticsRes] = await Promise.all([
        fetch(`${API_BASE}/projects/${projectId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE}/projects/${projectId}/tasks`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE}/projects/${projectId}/analytics`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const projectData = await projectRes.json();
      const tasksData = await tasksRes.json();
      const analyticsData = await analyticsRes.json();

      setSelectedProject(projectData.project);
      setProjectStats(projectData.stats);
      setTasks(tasksData);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setAppLoading(false);
    }
  };

  const createProject = async (name, description) => {
    try {
      const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, description }),
      });
      const project = await res.json();
      setProjects([...projects, project]);
      setCurrentPage('projects');
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const createTask = async (title, description, assignee, priority, dueDate, estimatedHours) => {
    if (!selectedProject) return;
    try {
      const res = await fetch(`${API_BASE}/projects/${selectedProject._id}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          assignee,
          priority,
          dueDate,
          estimatedHours: parseInt(estimatedHours) || 0,
        }),
      });
      const task = await res.json();
      setTasks([...tasks, task]);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const updatedTask = await res.json();
      setTasks(tasks.map(t => t._id === taskId ? updatedTask : t));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const addTeamMember = async (email, role) => {
    if (!selectedProject) return;
    try {
      const res = await fetch(`${API_BASE}/projects/${selectedProject._id}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email, role }),
      });
      const updatedProject = await res.json();
      setSelectedProject(updatedProject);
      setProjects(projects.map(p => p._id === selectedProject._id ? updatedProject : p));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-blue-600">TaskFlow</h1>
            <nav className="flex gap-6">
              <button
                onClick={() => setCurrentPage('projects')}
                className={`${currentPage === 'projects' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'}`}
              >
                Projects
              </button>
              {selectedProject && (
                <button
                  onClick={() => setCurrentPage('dashboard')}
                  className={`${currentPage === 'dashboard' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'}`}
                >
                  Dashboard
                </button>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">{user.name}</span>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4">
        {/* Projects Page */}
        {currentPage === 'projects' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-gray-800">Projects</h2>
              <CreateProjectModal onCreate={createProject} />
            </div>

            {appLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              </div>
            ) : projects.length === 0 ? (
              <div className="bg-white rounded-lg p-12 text-center">
                <p className="text-gray-600 mb-4">No projects yet. Create one to get started!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <ProjectCard
                    key={project._id}
                    project={project}
                    onClick={() => {
                      fetchProjectDetails(project._id);
                      setCurrentPage('dashboard');
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Dashboard Page */}
        {currentPage === 'dashboard' && selectedProject && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <button
                  onClick={() => setCurrentPage('projects')}
                  className="text-blue-600 hover:underline mb-2"
                >
                  ← Back to Projects
                </button>
                <h2 className="text-3xl font-bold text-gray-800">{selectedProject.name}</h2>
              </div>
              <TeamManagementModal
                project={selectedProject}
                onAddMember={addTeamMember}
              />
            </div>

            {appLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
                <StatCard label="Total Tasks" value={projectStats?.totalTasks} color="bg-blue-500" />
                <StatCard label="In Progress" value={projectStats?.inProgressTasks} color="bg-yellow-500" />
                <StatCard label="Completed" value={projectStats?.completedTasks} color="bg-green-500" />
                <StatCard label="Overdue" value={projectStats?.overdueTasks} color="bg-red-500" />
              </div>
            )}

            {analytics && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="bg-white rounded-lg p-6 shadow">
                  <h3 className="text-xl font-bold mb-4">Tasks by Status</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={Object.entries(analytics.byStatus).map(([name, value]) => ({ name, value }))}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        <Cell fill="#3B82F6" />
                        <Cell fill="#10B981" />
                        <Cell fill="#F59E0B" />
                        <Cell fill="#8B5CF6" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-lg p-6 shadow">
                  <h3 className="text-xl font-bold mb-4">Tasks by Priority</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={Object.entries(analytics.byPriority).map(([name, value]) => ({ name, value }))}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3B82F6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <TaskBoard
                title="To Do"
                status="Todo"
                tasks={tasks.filter(t => t.status === 'Todo')}
                onUpdateStatus={updateTaskStatus}
              />
              <TaskBoard
                title="In Progress"
                status="In Progress"
                tasks={tasks.filter(t => t.status === 'In Progress')}
                onUpdateStatus={updateTaskStatus}
              />
              <TaskBoard
                title="Done"
                status="Done"
                tasks={tasks.filter(t => t.status === 'Done')}
                onUpdateStatus={updateTaskStatus}
              />
            </div>

            <div className="mt-6">
              <CreateTaskModal
                projectId={selectedProject._id}
                projectMembers={selectedProject.members}
                onCreate={createTask}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ========== COMPONENTS ==========

function ProjectCard({ project, onClick }) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer p-6"
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800 flex-1">{project.name}</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          project.status === 'Active' ? 'bg-green-100 text-green-800' :
          project.status === 'On Hold' ? 'bg-yellow-100 text-yellow-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {project.status}
        </span>
      </div>
      <p className="text-gray-600 text-sm mb-4">{project.description}</p>
      <div className="flex items-center gap-2">
        <div className="flex -space-x-2">
          {project.members.slice(0, 3).map((member) => (
            <div
              key={member.user._id}
              className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-bold border-2 border-white"
            >
              {member.user.name[0].toUpperCase()}
            </div>
          ))}
        </div>
        {project.members.length > 3 && (
          <span className="text-xs text-gray-500">+{project.members.length - 3}</span>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className={`${color} rounded-lg p-6 text-white shadow`}>
      <p className="text-sm opacity-90">{label}</p>
      <p className="text-3xl font-bold mt-2">{value || 0}</p>
    </div>
  );
}

function TaskBoard({ title, status, tasks, onUpdateStatus }) {
  const statuses = {
    'Todo': ['In Progress'],
    'In Progress': ['In Review', 'Todo'],
    'Done': ['Todo', 'In Progress'],
  };

  return (
    <div className="bg-white rounded-lg p-4 shadow">
      <h3 className="font-bold text-gray-800 mb-4">{title}</h3>
      <div className="space-y-3">
        {tasks.length === 0 ? (
          <p className="text-gray-400 text-sm">No tasks</p>
        ) : (
          tasks.map((task) => (
            <TaskCard key={task._id} task={task} onUpdateStatus={onUpdateStatus} />
          ))
        )}
      </div>
    </div>
  );
}

function TaskCard({ task, onUpdateStatus }) {
  const [showActions, setShowActions] = useState(false);

  const nextStatuses = {
    'Todo': ['In Progress'],
    'In Progress': ['In Review', 'Todo'],
    'In Review': ['Done', 'In Progress'],
    'Done': ['Todo'],
  };

  return (
    <div className="border rounded-lg p-3 bg-gray-50 hover:bg-gray-100 transition relative">
      <h4 className="font-semibold text-sm text-gray-800 mb-2">{task.title}</h4>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs px-2 py-1 rounded ${
          task.priority === 'Critical' ? 'bg-red-100 text-red-800' :
          task.priority === 'High' ? 'bg-orange-100 text-orange-800' :
          task.priority === 'Medium' ? 'bg-blue-100 text-blue-800' :
          'bg-green-100 text-green-800'
        }`}>
          {task.priority}
        </span>
        {task.assignee && (
          <span className="text-xs text-gray-600">Assigned: {task.assignee.name}</span>
        )}
      </div>
      {task.dueDate && (
        <p className="text-xs text-gray-500 mb-2">
          Due: {new Date(task.dueDate).toLocaleDateString()}
        </p>
      )}
      <div className="relative">
        <button
          onClick={() => setShowActions(!showActions)}
          className="text-xs text-blue-600 hover:underline"
        >
          Change Status
        </button>
        {showActions && (
          <div className="absolute top-full left-0 bg-white border rounded shadow-lg z-10 mt-1">
            {(nextStatuses[task.status] || []).map((status) => (
              <button
                key={status}
                onClick={() => {
                  onUpdateStatus(task._id, status);
                  setShowActions(false);
                }}
                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
              >
                → {status}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CreateProjectModal({ onCreate }) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name.trim()) {
      onCreate(formData.name, formData.description);
      setFormData({ name: '', description: '' });
      setIsOpen(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        + New Project
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h3 className="text-xl font-bold mb-4">Create New Project</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Project Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          />
          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
            rows="3"
          />
          <div className="flex gap-2">
            <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg">
              Create
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex-1 bg-gray-300 py-2 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CreateTaskModal({ projectId, projectMembers, onCreate }) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignee: '',
    priority: 'Medium',
    dueDate: '',
    estimatedHours: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.title.trim()) {
      onCreate(
        formData.title,
        formData.description,
        formData.assignee || null,
        formData.priority,
        formData.dueDate || null,
        formData.estimatedHours
      );
      setFormData({
        title: '',
        description: '',
        assignee: '',
        priority: 'Medium',
        dueDate: '',
        estimatedHours: '',
      });
      setIsOpen(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
      >
        + Add New Task
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold mb-4">Create New Task</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Task Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
            required
          />
          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
            rows="3"
          />
          <select
            value={formData.assignee}
            onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          >
            <option value="">Assign to...</option>
            {projectMembers?.map((member) => (
              <option key={member.user._id} value={member.user._id}>
                {member.user.name}
              </option>
            ))}
          </select>
          <select
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          >
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
            <option value="Critical">Critical Priority</option>
          </select>
          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          />
          <input
            type="number"
            placeholder="Estimated Hours"
            value={formData.estimatedHours}
            onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
            min="0"
          />
          <div className="flex gap-2">
            <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded-lg">
              Create Task
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex-1 bg-gray-300 py-2 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TeamManagementModal({ project, onAddMember }) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ email: '', role: 'Member' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.email.trim()) {
      onAddMember(formData.email, formData.role);
      setFormData({ email: '', role: 'Member' });
      setIsOpen(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
      >
        Manage Team
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Manage Team Members</h3>

            <div className="mb-6">
              <h4 className="font-semibold mb-3">Current Members</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {project.members?.map((member) => (
                  <div key={member.user._id} className="flex justify-between items-center p-2 bg-gray-100 rounded">
                    <div>
                      <p className="font-semibold text-sm">{member.user.name}</p>
                      <p className="text-xs text-gray-600">{member.user.email}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      member.role === 'Admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 border-t pt-4">
              <h4 className="font-semibold">Add Team Member</h4>
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg"
              />
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg"
              >
                <option value="Member">Member</option>
                <option value="Admin">Admin</option>
              </select>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-purple-600 text-white py-2 rounded-lg">
                  Add Member
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 bg-gray-300 py-2 rounded-lg"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

// ========== EXPORT ==========
export default function RootApp() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}
