import React, { useState } from 'react';

const AddColumnModal = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Column title is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onSubmit(formData);
      onClose();
    } catch (err) {
      setError('Failed to create column');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content add-column-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Column</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="error">{error}</div>}

            
            <div className="form-section">
              <div className="section-header">
                <h3>Column Details</h3>
              </div>

              <div className="form-group">
                <label htmlFor="title">
                  Column Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  autoFocus
                  placeholder="e.g., To Do, In Progress, Done..."
                  maxLength={50}
                />
                <small className="input-help">
                  Choose a clear, descriptive name for your column
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="description">
                  Description (Optional)
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Add a description to help your team understand this column's purpose..."
                  maxLength={200}
                />
                <small className="input-help">
                  Describe what tasks in this column represent
                </small>
              </div>
            </div>

            
            <div className="column-preview">
              <h4>Preview</h4>
              <div className="preview-column">
                <div className="preview-header">
                  <span className="preview-title">
                    {formData.title || 'Column Title'}
                  </span>
                  <button className="preview-add-btn" type="button">+ Add Task</button>
                </div>
                <div className="preview-tasks">
                  <div className="preview-task">
                    <div className="task-indicator"></div>
                    <span>Sample Task</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Column'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddColumnModal;
