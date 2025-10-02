import React, { useState, useEffect } from 'react';
import { columnService } from '../services/kanbanService';

const ManageColumnModal = ({ board, onClose, onUpdate }) => {
  const [columns, setColumns] = useState([]);
  const [editingColumn, setEditingColumn] = useState(null);
  const [newColumnData, setNewColumnData] = useState({
    title: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [draggedIndex, setDraggedIndex] = useState(null);

  useEffect(() => {
    if (board?.columns) {
      setColumns([...board.columns].sort((a, b) => a.position - b.position));
    }
  }, [board]);

  const handleNewColumnChange = (e) => {
    const { name, value } = e.target;
    setNewColumnData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreateColumn = async (e) => {
    e.preventDefault();
    if (!newColumnData.title.trim()) {
      setError('Column title is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await columnService.createColumn(board.id, newColumnData);
      setNewColumnData({ title: '', description: '' });
      onUpdate();
    } catch (err) {
      setError('Failed to create column');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditColumn = (column) => {
    setEditingColumn({
      ...column,
      title: column.title,
      description: column.description || ''
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingColumn(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdateColumn = async (e) => {
    e.preventDefault();
    if (!editingColumn.title.trim()) {
      setError('Column title is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await columnService.updateColumn(editingColumn.id, {
        title: editingColumn.title,
        description: editingColumn.description
      });
      setEditingColumn(null);
      onUpdate();
    } catch (err) {
      setError('Failed to update column');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteColumn = async (columnId) => {
    if (!window.confirm('Are you sure you want to delete this column? All tasks in this column will also be deleted.')) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      await columnService.deleteColumn(columnId);
      onUpdate();
    } catch (err) {
      setError('Failed to delete column');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, dropIndex) => {
    e.preventDefault();

    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    const newColumns = [...columns];
    const draggedColumn = newColumns[draggedIndex];
    newColumns.splice(draggedIndex, 1);
    newColumns.splice(dropIndex, 0, draggedColumn);


    const updatedColumns = newColumns.map((col, index) => ({
      ...col,
      position: index
    }));

    setColumns(updatedColumns);
    setDraggedIndex(null);

    try {
      await columnService.reorderColumns(board.id, updatedColumns.map(col => ({
        id: col.id,
        position: col.position
      })));
      onUpdate();
    } catch (err) {
      setError('Failed to reorder columns');
      console.error(err);

      if (board?.columns) {
        setColumns([...board.columns].sort((a, b) => a.position - b.position));
      }
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content manage-column-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Manage Columns</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {error && <div className="error">{error}</div>}

          {/* Existing Columns */}
          <div className="form-section">
            <div className="section-header">
              <h3>Existing Columns</h3>
              <span className="section-count">{columns.length}</span>
            </div>

            {columns.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <p>No columns yet</p>
                <small>Create your first column below</small>
              </div>
            ) : (
              <div className="columns-list">
                {columns.map((column, index) => (
                  <div
                    key={column.id}
                    className={`column-item ${draggedIndex === index ? 'dragging' : ''}`}
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnd={handleDragEnd}
                  >
                    <div className="column-drag-handle">⋮⋮</div>

                    {editingColumn && editingColumn.id === column.id ? (
                      <form onSubmit={handleUpdateColumn} className="column-edit-form">
                        <div className="form-group">
                          <input
                            type="text"
                            name="title"
                            value={editingColumn.title}
                            onChange={handleEditChange}
                            required
                            autoFocus
                            maxLength={50}
                          />
                        </div>
                        <div className="form-group">
                          <textarea
                            name="description"
                            value={editingColumn.description}
                            onChange={handleEditChange}
                            rows={2}
                            placeholder="Column description..."
                            maxLength={200}
                          />
                        </div>
                        <div className="column-edit-actions">
                          <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                            Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditingColumn(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="column-info">
                        <div className="column-header-info">
                          <h4>{column.title}</h4>
                          <span className="task-count">
                            {column.tasks?.length || 0} tasks
                          </span>
                        </div>
                        {column.description && (
                          <p className="column-description">{column.description}</p>
                        )}
                        <div className="column-actions">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleEditColumn(column)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteColumn(column.id)}
                            disabled={loading}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add New Column */}
          <div className="form-section">
            <div className="section-header">
              <h3>Add New Column</h3>
            </div>

            <form onSubmit={handleCreateColumn}>
              <div className="form-group">
                <label htmlFor="new-title">
                  Column Title *
                </label>
                <input
                  type="text"
                  id="new-title"
                  name="title"
                  value={newColumnData.title}
                  onChange={handleNewColumnChange}
                  required
                  placeholder="e.g., To Do, In Progress, Done..."
                  maxLength={50}
                />
                <small className="input-help">
                  Choose a clear, descriptive name for your column
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="new-description">
                  Description (Optional)
                </label>
                <textarea
                  id="new-description"
                  name="description"
                  value={newColumnData.description}
                  onChange={handleNewColumnChange}
                  rows={3}
                  placeholder="Add a description to help your team understand this column's purpose..."
                  maxLength={200}
                />
                <small className="input-help">
                  Describe what tasks in this column represent
                </small>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Column'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageColumnModal;
