import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProjects, createProject, deleteProject } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Projects.css';

const Projects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data } = await getProjects();
      setProjects(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setFormError('Project name is required'); return; }
    setSubmitting(true);
    setFormError('');
    try {
      const { data } = await createProject(form);
      setProjects([data, ...projects]);
      setForm({ name: '', description: '' });
      setShowModal(false);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Delete this project and all its tasks? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await deleteProject(id);
      setProjects(projects.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    } finally {
      setDeletingId(null);
    }
  };

  const getInitials = (name) => name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  const isOwner = (project) => project.owner._id === user?._id;

  if (loading) return <div className="container"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Projects</h1>
            <p className="page-subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''} found</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + New Project
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-icon">🗂️</div>
            <h3>No projects yet</h3>
            <p>Create your first project to start organizing tasks with your team.</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              Create First Project
            </button>
          </div>
        ) : (
          <div className="projects-grid">
            {projects.map((project) => (
              <Link to={`/projects/${project._id}`} key={project._id} className="project-card">
                <div className="project-card-top">
                  <div className="project-icon">
                    {project.name[0].toUpperCase()}
                  </div>
                  {isOwner(project) && (
                    <button
                      className="project-delete-btn"
                      onClick={(e) => handleDelete(project._id, e)}
                      disabled={deletingId === project._id}
                      title="Delete project"
                    >
                      {deletingId === project._id ? '...' : '🗑️'}
                    </button>
                  )}
                </div>

                <h3 className="project-name">{project.name}</h3>
                {project.description && (
                  <p className="project-desc">{project.description}</p>
                )}

                <div className="project-meta">
                  <div className="project-members">
                    {project.members.slice(0, 4).map((m, i) => (
                      <div
                        key={m.user._id}
                        className="avatar avatar-sm"
                        style={{ marginLeft: i > 0 ? '-8px' : 0, zIndex: 10 - i }}
                        title={m.user.name}
                      >
                        {getInitials(m.user.name)}
                      </div>
                    ))}
                    {project.members.length > 4 && (
                      <div className="avatar avatar-sm members-more">
                        +{project.members.length - 4}
                      </div>
                    )}
                  </div>
                  <div className="project-role-badge">
                    <span className={`badge ${isOwner(project) ? 'badge-admin' : 'badge-member'}`}>
                      {isOwner(project) ? 'Admin' : 'Member'}
                    </span>
                  </div>
                </div>

                <div className="project-footer">
                  <span className="project-date">
                    Created {new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span className="project-arrow">→</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Project</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            {formError && <div className="error-msg" style={{ marginBottom: 16 }}>{formError}</div>}

            <form onSubmit={handleCreate} className="modal-form">
              <div className="form-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Marketing Website Redesign"
                  value={form.name}
                  onChange={(e) => { setForm({ ...form, name: e.target.value }); setFormError(''); }}
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="form-control"
                  placeholder="What is this project about?"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
