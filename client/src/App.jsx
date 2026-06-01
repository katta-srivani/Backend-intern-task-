import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from './api';

const emptyTask = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
};

function App() {
  const [mode, setMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    adminKey: '',
  });
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [tasks, setTasks] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const isAuthenticated = Boolean(user && localStorage.getItem('token'));

  const dashboardTitle = useMemo(() => {
    if (!user) return 'Protected Dashboard';
    return `${user.name}'s ${user.role === 'admin' ? 'Admin' : 'User'} Dashboard`;
  }, [user]);

  useEffect(() => {
    if (isAuthenticated) {
      loadTasks();
    }
  }, [isAuthenticated]);

  function updateAuthField(event) {
    const { name, value } = event.target;
    setAuthForm((current) => ({ ...current, [name]: value }));
  }

  function updateTaskField(event) {
    const { name, value } = event.target;
    setTaskForm((current) => ({ ...current, [name]: value }));
  }

  function handleSuccess(text) {
    setMessage(text);
    setError('');
  }

  function handleError(requestError) {
    setError(requestError.message);
    setMessage('');
  }

  async function submitAuth(event) {
    event.preventDefault();

    try {
      const path = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login'
        ? { email: authForm.email, password: authForm.password }
        : authForm;
      const data = await apiRequest(path, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      handleSuccess(data.message);
    } catch (requestError) {
      handleError(requestError);
    }
  }

  async function loadTasks() {
    try {
      const data = await apiRequest('/tasks');
      setTasks(data.data);
    } catch (requestError) {
      handleError(requestError);
    }
  }

  async function createTask(event) {
    event.preventDefault();

    try {
      const data = await apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify(taskForm),
      });

      setTasks((current) => [data.data, ...current]);
      setTaskForm(emptyTask);
      handleSuccess(data.message);
    } catch (requestError) {
      handleError(requestError);
    }
  }

  async function updateTask(task, changes) {
    try {
      const data = await apiRequest(`/tasks/${task._id}`, {
        method: 'PATCH',
        body: JSON.stringify(changes),
      });

      setTasks((current) => current.map((item) => (item._id === task._id ? data.data : item)));
      handleSuccess(data.message);
    } catch (requestError) {
      handleError(requestError);
    }
  }

  async function deleteTask(taskId) {
    try {
      const data = await apiRequest(`/tasks/${taskId}`, { method: 'DELETE' });
      setTasks((current) => current.filter((task) => task._id !== taskId));
      handleSuccess(data.message);
    } catch (requestError) {
      handleError(requestError);
    }
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setTasks([]);
    handleSuccess('Logged out successfully');
  }

  return (
    <main className="app-shell">
      <section className="auth-panel">
        <div>
          <p className="eyebrow">REST API Assignment</p>
          <h1>Auth, roles, and task CRUD</h1>
          <p className="lead">Use this UI to test registration, login, JWT protected routes, and role-based task access.</p>
        </div>

        {!isAuthenticated ? (
          <form className="card auth-card" onSubmit={submitAuth}>
            <div className="tabs">
              <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
              <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
            </div>

            {mode === 'register' && (
              <input name="name" value={authForm.name} onChange={updateAuthField} placeholder="Name" required />
            )}
            <input name="email" type="email" value={authForm.email} onChange={updateAuthField} placeholder="Email" required />
            <input name="password" type="password" value={authForm.password} onChange={updateAuthField} placeholder="Password" required />

            {mode === 'register' && (
              <>
                <select name="role" value={authForm.role} onChange={updateAuthField}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
                {authForm.role === 'admin' && (
                  <input name="adminKey" value={authForm.adminKey} onChange={updateAuthField} placeholder="Admin registration key" />
                )}
              </>
            )}

            <button type="submit">{mode === 'login' ? 'Login' : 'Create Account'}</button>
          </form>
        ) : (
          <div className="card profile-card">
            <span>{user.email}</span>
            <strong>{dashboardTitle}</strong>
            <button type="button" onClick={logout}>Logout</button>
          </div>
        )}
      </section>

      {(message || error) && (
        <p className={error ? 'notice error' : 'notice success'}>{error || message}</p>
      )}

      {isAuthenticated && (
        <section className="dashboard">
          <form className="card task-form" onSubmit={createTask}>
            <h2>Create Task</h2>
            <input name="title" value={taskForm.title} onChange={updateTaskField} placeholder="Task title" required />
            <textarea name="description" value={taskForm.description} onChange={updateTaskField} placeholder="Description" />
            <div className="form-row">
              <select name="status" value={taskForm.status} onChange={updateTaskField}>
                <option value="todo">Todo</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
              <select name="priority" value={taskForm.priority} onChange={updateTaskField}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <button type="submit">Add Task</button>
          </form>

          <div className="task-list">
            <div className="list-heading">
              <h2>Tasks</h2>
              <button type="button" onClick={loadTasks}>Refresh</button>
            </div>
            {tasks.map((task) => (
              <article className="card task-card" key={task._id}>
                <div>
                  <h3>{task.title}</h3>
                  <p>{task.description || 'No description'}</p>
                  <span>{task.priority} priority</span>
                </div>
                <select value={task.status} onChange={(event) => updateTask(task, { status: event.target.value })}>
                  <option value="todo">Todo</option>
                  <option value="in_progress">In progress</option>
                  <option value="done">Done</option>
                </select>
                <button type="button" onClick={() => deleteTask(task._id)}>Delete</button>
              </article>
            ))}
            {tasks.length === 0 && <p className="empty">No tasks yet.</p>}
          </div>
        </section>
      )}
    </main>
  );
}

export default App;

