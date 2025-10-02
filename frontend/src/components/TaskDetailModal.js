import React, { useState, useEffect } from 'react';
import { taskService, tagService } from '../services/kanbanService';

const TaskDetailModal = ({ task, boardMembers, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    assigneeIds: task?.assignees?.map(a => a.user.id) || [],
    tagIds: task?.tags?.map(t => t.tag.id) || []
  });
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    try {
      const tagsData = await tagService.getTags();
      setTags(tagsData);
    } catch (error) {
      console.error('Failed to fetch tags:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAssigneeChange = (userId) => {
    setFormData(prev => ({
      ...prev,
      assigneeIds: prev.assigneeIds.includes(userId)
        ? prev.assigneeIds.filter(id => id !== userId)
        : [...prev.assigneeIds, userId]
    }));
  };

  const handleTagChange = (tagId) => {
    setFormData(prev => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId)
        ? prev.tagIds.filter(id => id !== tagId)
        : [...prev.tagIds, tagId]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await taskService.updateTask(task.id, formData);
      onUpdate();
      onClose();
    } catch (err) {
      setError('Failed to update task');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskService.deleteTask(task.id);
        onUpdate();
        onClose();
      } catch (err) {
        setError('Failed to delete task');
        console.error(err);
      }
    }
  };

  if (!task) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content task-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Task Details</h2>
          <button className="modal-close" onClick={onClose}></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="error">{error}</div>}

            <div className="form-section">
              <div className="section-header">
                <h3>Task Information</h3>
              </div>

              <div className="form-group">
                <label htmlFor="title">
                  Task Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="Enter task title..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Add a detailed description..."
                />
              </div>
            </div>

            <div className="members-section">
              <h3>Assignees ({formData.assigneeIds.length} selected)</h3>
              <div className="checkbox-group">
                {boardMembers.map(member => (
                  <label key={member.id} className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={formData.assigneeIds.includes(member.id)}
                      onChange={() => handleAssigneeChange(member.id)}
                    />
                    <div className="user-info">
                      <div className="user-avatar">
                        {(member.name || member.email).charAt(0).toUpperCase()}
                      </div>
                      <div className="user-details">
                        <span className="user-name">{member.name || member.email}</span>
                        <span className="user-role">Board Member</span>
                      </div>
                    </div>
                  </label>
                ))}
                {boardMembers.length === 0 && (
                  <div className="empty-state">
                    <p>No team members available</p>
                    <small>Add members to the board first</small>
                  </div>
                )}
              </div>
            </div>

            <div className="members-section">
              <h3>Tags ({formData.tagIds.length} selected)</h3>
              <div className="checkbox-group">
                {tags.map(tag => (
                  <label key={tag.id} className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={formData.tagIds.includes(tag.id)}
                      onChange={() => handleTagChange(tag.id)}
                    />
                    <div className="tag-info">
                      <div className="tag-preview" style={{
                        backgroundColor: tag.color || 'var(--gray-200)',
                        color: tag.color ? '#fff' : 'var(--gray-700)',
                        padding: '6px 12px',
                        borderRadius: '16px',
                        fontSize: '13px',
                        fontWeight: '600',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        <span className="tag-dot" style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: tag.color ? '#fff' : 'var(--gray-500)',
                          opacity: 0.8
                        }}></span>
                        {tag.name}
                      </div>
                    </div>
                  </label>
                ))}
                {tags.length === 0 && (
                  <div className="empty-state">
                    <p>No tags available</p>
                    <small>Create tags in board settings</small>
                  </div>
                )}
              </div>
            </div>

            <div className="task-meta">
              <div className="meta-item">
                <span className="meta-icon"></span>
                <div className="meta-content">
                  <strong>Created</strong>
                  <span>{new Date(task.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</span>
                </div>
              </div>
              {task.updatedAt !== task.createdAt && (
                <div className="meta-item">
                  <span className="meta-icon"></span>
                  <div className="meta-content">
                    <strong>Last Updated</strong>
                    <span>{new Date(task.updatedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</span>
                  </div>
                </div>
              )}
              <div className="meta-item">
                <span className="meta-icon"></span>
                <div className="meta-content">
                  <strong>Created by</strong>
                  <span>{task.creator?.name || task.creator?.email || 'Unknown'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleDelete}
            >
              Delete
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskDetailModal;
