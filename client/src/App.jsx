import { Routes, Route, Link } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import Tasks from './pages/Tasks';
import TaskForm from './pages/TaskForm';
import Users from './pages/Users';

const staff = ['admin', 'manager'];

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:id" element={<ProjectDetails />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/tasks/new" element={<ProtectedRoute roles={staff}><TaskForm /></ProtectedRoute>} />
        <Route path="/tasks/:id/edit" element={<ProtectedRoute roles={staff}><TaskForm /></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={
        <div className="auth-wrap"><div className="auth-card">
          <h1>Page not found</h1>
          <p className="muted">That address does not exist.</p>
          <Link className="btn" to="/">Go to dashboard</Link>
        </div></div>
      } />
    </Routes>
  );
}
