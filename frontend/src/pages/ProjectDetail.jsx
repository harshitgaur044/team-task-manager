import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getProject, getTasks, createTask, updateTask, deleteTask,
  addMember, removeMember
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import './ProjectDetail.css';

const COLUMNS = [
  { key: 'todo', label: 'To Do', emoji: '🎯' },
  { key: 'inprogress', label: 'In Progress', emoji: '⚡' },
  { key: 'done', label: 'Done', emoji: '✅' },
];

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['todo', 'inprogress', 'done'];

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editTask, setEditTask] = useState(null);

  // Forms
  const [taskForm, setTaskForm] = useState({
    title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '', status: 'todo'
  });
  const [taskError, setTaskError] = useState('');
  const [submittingTask, setSubmittingTask] = useState(false);

  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('Member');
  const [memberError, setMemberError] = useState('');
  const [submittingMember, setSubmittingMember] = useState(false);

  const isAdmin = project &&
    (project.owner._id === user?._id ||
      project.members.some(m => m.user._id === user?._id && m.role === 'Admin'));

  const fetchAll = useCallback(async () => {
    try {
      const [projRes, taskRes] = await Promise.all([getProject(id), getTasks(id)]);
      setProject(projRes.data);
      setTasks(taskRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openCreateTask = () => {
    setEditTask(null);
    setTaskForm({ title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '', status: 'todo' });
    setTaskError('');
    setShowTaskModal(true);
  };

  const openEditTask = (task) => {
    setEditTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      assignedTo: task.assignedTo?._id || '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
      status: task.status
    });
    setTaskError('');
    setShowTaskModal(true);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) { setTaskError('Task title is required'); return; }
    setSubmittingTask(true);
    setTaskError('');
    try {
      const payload = { ...taskForm, assignedTo: taskForm.assignedTo || null, dueDate: taskForm.dueDate || null };
      if (editTask) {
        const { data } = await updateTask(id, editTask._id, payload);
        setTasks(tasks.map(t => t._id === editTask._id ? data : t));
      } else {
        const { data } = await createTask(id, payload);
        setTasks([data, ...tasks]);
      }
      setShowTaskModal(false);
    } catch (err) {
      setTaskError(err.response?.data?.message || 'Failed to save task');
    } finally {
      setSubmittingTask(false);
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      const { data } = await updateTask(id, task._id, { status: newStatus });
      setTasks(tasks.map(t => t._id === task._id ? data : t));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(id, taskId);
      setTasks(tasks.filter(t => t._id !== taskId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete task');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberEmail.trim()) { setMemberError('Email is required'); return; }
    setSubmittingMember(true);
    setMemberError('');
    try {
      const { data } = await addMember(id, { email: memberEmail, role: memberRole });
      setProject(data);
      setMemberEmail('');
      setMemberRole('Member');
    } catch (err) {
      setMemberError(err.response?.data?.message || 'Failed to add member');
    } finally {
      setSubmittingMember(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Remove this member?')) return;
    try {
      const { data } = await removeMember(id, userId);
      setProject(data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove member');
    }
  };

  const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const isOverdue = (task) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  if (loading) return <div className="container"><div className="spinner" /></div>;
  if (error) return <div className="container" style={{ paddingTop: 40 }}><div className="error-msg">{error}</div></div>;
  if (!project) return null;

  const tasksByStatus = (status) => tasks.filter(t => t.status === status);

  return (
    <div className="page">
      <div className="container">
        {/* Back */}
        <button className="back-btn" onClick={() => navigate('/projects')}>
          ← Back to Projects
        </button>

        {/* Project Header */}
        <div className="project-detail-header">
          <div className="project-detail-icon">{project.name[0].toUpperCase()}</div>
          <div className="project-detail-info">
            <h1 className="project-detail-title">{project.name}</h1>
            {project.description && (
              <p className="project-detail-desc">{project.description}</p>
            )}
            <div className="project-detail-meta">
              <span>👤 Owner: <strong>{project.owner.name}</strong></span>
              <span>👥 {project.members.length} member{project.members.length !== 1 ? 's' : ''}</span>
              <span>📋 {tasks.length} task{tasks.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
          <div className="project-detail-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => setShowMemberModal(true)}>
              👥 Members
            </button>
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={openCreateTask}>
                + Add Task
              </button>
            )}
          </div>
        </div>

        {/* Kanban Board */}
        <div className="kanban-board">
          {COLUMNS.map(col => (
            <div key={col.key} className="kanban-column">
              <div className="kanban-column-header">
                <div className="kanban-column-title">
                  <span>{col.emoji}</span>
                  <span>{col.label}</span>
                  <span className={`kanban-count kanban-count-${col.key}`}>
                    {tasksByStatus(col.key).length}
                  </span>
                </div>
              </div>

              <div className="kanban-cards">
                {tasksByStatus(col.key).length === 0 ? (
                  <div className="kanban-empty">No tasks here</div>
                ) : (
                  tasksByStatus(col.key).map(task => (
                    <div key={task._id} className={`task-card ${isOverdue(task) ? 'task-overdue' : ''}`}>
                      <div className="task-card-header">
                        <span className={`badge badge-${task.priority}`}>
                          {task.priority}
                        </span>
                        {isAdmin && (
                          <div className="task-card-actions">
                            <button onClick={() => openEditTask(task)} title="Edit" className="task-action-btn">✏️</button>
                            <button onClick={() => handleDeleteTask(task._id)} title="Delete" className="task-action-btn">🗑️</button>
                          </div>
                        )}
                      </div>

                      <h4 className={`task-card-title ${task.status === 'done' ? 'done' : ''}`}>
                        {task.title}
                      </h4>

                      {task.description && (
                        <p className="task-card-desc">{task.description}</p>
                      )}

                      <div className="task-card-footer">
                        {task.assignedTo ? (
                          <div className="task-assigned">
                            <div className="avatar avatar-sm" title={task.assignedTo.name}>
                              {getInitials(task.assignedTo.name)}
                            </div>
                            <span>{task.assignedTo.name.split(' ')[0]}</span>
                          </div>
                        ) : (
                          <span className="task-unassigned">Unassigned</span>
                        )}

                        {task.dueDate && (
                          <span className={`task-due ${isOverdue(task) ? 'overdue' : ''}`}>
                            📅 {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>

                      {/* Status change dropdown */}
                      <select
                        className="task-status-select"
                        value={task.status}
                        onChange={(e) => handleStatusChange(task, e.target.value)}
                        disabled={!isAdmin && task.assignedTo?._id !== user?._id}
                      >
                        {STATUSES.map(s => (
                          <option key={s} value={s}>
                            {s === 'todo' ? '🎯 To Do' : s === 'inprogress' ? '⚡ In Progress' : '✅ Done'}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editTask ? 'Edit Task' : 'Create New Task'}</h2>
              <button className="modal-close" onClick={() => setShowTaskModal(false)}>✕</button>
            </div>
            {taskError && <div className="error-msg" style={{ marginBottom: 16 }}>{taskError}</div>}
            <form onSubmit={handleTaskSubmit} className="modal-form">
              <div className="form-group">
                <label>Title *</label>
                <input type="text" className="form-control" placeholder="What needs to be done?"
                  value={taskForm.title}
                  onChange={e => { setTaskForm({ ...taskForm, title: e.target.value }); setTaskError(''); }}
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-control" placeholder="Add more details..." rows={3}
                  value={taskForm.description}
                  onChange={e => setTaskForm({ ...taskForm, description: e.target.value })}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Priority</label>
                  <select className="form-control" value={taskForm.priority}
                    onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
                    {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select className="form-control" value={taskForm.status}
                    onChange={e => setTaskForm({ ...taskForm, status: e.target.value })}>
                    <option value="todo">To Do</option>
                    <option value="inprogress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Assign To</label>
                  <select className="form-control" value={taskForm.assignedTo}
                    onChange={e => setTaskForm({ ...taskForm, assignedTo: e.target.value })}>
                    <option value="">Unassigned</option>
                    {project.members.map(m => (
                      <option key={m.user._id} value={m.user._id}>{m.user.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input type="date" className="form-control"
                    value={taskForm.dueDate}
                    onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submittingTask}>
                  {submittingTask ? 'Saving...' : (editTask ? 'Save Changes' : 'Create Task')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Members Modal */}
      {showMemberModal && (
        <div className="modal-overlay" onClick={() => setShowMemberModal(false)}>
          <div className="modal" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Team Members</h2>
              <button className="modal-close" onClick={() => setShowMemberModal(false)}>✕</button>
            </div>

            <div className="members-list">
              {project.members.map(m => (
                <div key={m.user._id} className="member-row">
                  <div className="avatar">{getInitials(m.user.name)}</div>
                  <div className="member-info">
                    <div className="member-name">{m.user.name}
                      {m.user._id === project.owner._id && <span className="owner-tag"> 👑</span>}
                    </div>
                    <div className="member-email">{m.user.email}</div>
                  </div>
                  <span className={`badge badge-${m.role.toLowerCase()}`}>{m.role}</span>
                  {isAdmin && m.user._id !== project.owner._id && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleRemoveMember(m.user._id)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            {isAdmin && (
              <div className="add-member-section">
                <h3>Add Member</h3>
                {memberError && <div className="error-msg" style={{ marginBottom: 12 }}>{memberError}</div>}
                <form onSubmit={handleAddMember}>
                  <div className="form-row" style={{ marginBottom: 12 }}>
                    <div className="form-group" style={{ flex: 2 }}>
                      <input type="email" className="form-control" placeholder="member@email.com"
                        value={memberEmail}
                        onChange={e => { setMemberEmail(e.target.value); setMemberError(''); }}
                      />
                    </div>
                    <div className="form-group">
                      <select className="form-control" value={memberRole}
                        onChange={e => setMemberRole(e.target.value)}>
                        <option value="Member">Member</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={submittingMember}>
                    {submittingMember ? 'Adding...' : '+ Add Member'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
