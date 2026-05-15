import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const statusLabel = { todo: 'To Do', inprogress: 'In Progress', done: 'Done' };
const priorityLabel = { low: 'Low', medium: 'Medium', high: 'High' };

const isOverdue = (task) =>
  task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState({ tasks: [], stats: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data: res } = await getDashboard();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) return <div className="container"><div className="spinner" /></div>;

  const { stats, tasks } = data;

  const statCards = [
    { label: 'Total Projects', value: stats.totalProjects || 0, icon: '📁', color: 'primary' },
    { label: 'Total Tasks', value: stats.total || 0, icon: '📋', color: 'primary' },
    { label: 'In Progress', value: stats.inprogress || 0, icon: '⚡', color: 'warning' },
    { label: 'Completed', value: stats.done || 0, icon: '✅', color: 'success' },
    { label: 'To Do', value: stats.todo || 0, icon: '🎯', color: 'info' },
    { label: 'Overdue', value: stats.overdue || 0, icon: '🔴', color: 'danger' },
  ];

  return (
    <div className="page">
      <div className="container">
        {/* Header */}
        <div className="dash-header">
          <div>
            <h1 className="dash-greeting">
              {greeting()}, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="dash-subtitle">Here's what's happening across your projects.</p>
          </div>
          <Link to="/projects" className="btn btn-primary">
            + New Project
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          {statCards.map((s) => (
            <div key={s.label} className={`stat-card stat-${s.color}`}>
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Tasks */}
        <div className="dash-section">
          <div className="dash-section-header">
            <h2>Recent Tasks</h2>
            <Link to="/projects" className="btn btn-ghost btn-sm">View Projects →</Link>
          </div>

          {tasks.length === 0 ? (
            <div className="empty-state card">
              <div className="empty-icon">📭</div>
              <h3>No tasks yet</h3>
              <p>Create a project and start adding tasks to see them here.</p>
              <Link to="/projects" className="btn btn-primary">Go to Projects</Link>
            </div>
          ) : (
            <div className="tasks-list">
              {tasks.map((task) => (
                <Link
                  to={`/projects/${task.project?._id}`}
                  key={task._id}
                  className="task-row"
                >
                  <div className="task-row-left">
                    <div className={`task-status-dot status-${task.status}`} />
                    <div>
                      <div className={`task-row-title ${task.status === 'done' ? 'done' : ''}`}>
                        {task.title}
                      </div>
                      <div className="task-row-project">
                        📁 {task.project?.name}
                      </div>
                    </div>
                  </div>
                  <div className="task-row-right">
                    {isOverdue(task) && (
                      <span className="overdue-badge">Overdue</span>
                    )}
                    <span className={`badge badge-${task.priority}`}>
                      {priorityLabel[task.priority]}
                    </span>
                    <span className={`badge badge-${task.status}`}>
                      {statusLabel[task.status]}
                    </span>
                    {task.assignedTo && (
                      <div className="avatar avatar-sm" title={task.assignedTo.name}>
                        {task.assignedTo.name[0].toUpperCase()}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
