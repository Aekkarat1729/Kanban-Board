import React, { useState, useEffect } from 'react';
import { tagService } from '../services/api';

const TagManagementModal = ({ isOpen, onClose, boardId, onTagsUpdate }) => {
  const [tags, setTags] = useState([]);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#3B82F6');
  const [loading, setLoading] = useState(false);

  const predefinedColors = [
    '#3B82F6', 
    '#10B981', 
    '#F59E0B', 
    '#EF4444', 
    '#8B5CF6', 
    '#F97316', 
    '#06B6D4', 
    '#84CC16', 
  ];

  const fetchTags = async () => {
    try {
      setLoading(true);
      const response = await tagService.getTags(boardId);
      setTags(response.data || []);
    } catch (error) {
      console.error('Failed to fetch tags:', error);
      setTags([]); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchTags();
    }

  }, [isOpen]);

  const handleCreateTag = async (e) => {
    e.preventDefault();
    if (!newTagName.trim()) return;

    console.log('Creating tag with data:', {
      name: newTagName.trim(),
      color: newTagColor,
      boardId: boardId
    });

    try {
      await tagService.createTag({
        name: newTagName.trim(),
        color: newTagColor,
        boardId: boardId
      });
      
      setNewTagName('');
      setNewTagColor('#3B82F6');
      fetchTags();
      onTagsUpdate && onTagsUpdate();
    } catch (error) {
      console.error('Failed to create tag:', error);
      alert('Failed to create tag: ' + (error.message || 'Unknown error'));
    }
  };

  const handleDeleteTag = async (tagId) => {
    if (!window.confirm('Are you sure you want to delete this tag?')) return;

    try {
      await tagService.deleteTag(tagId);
      fetchTags();
      onTagsUpdate && onTagsUpdate();
    } catch (error) {
      console.error('Failed to delete tag:', error);
      alert('Failed to delete tag');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content manage-members-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Manage Tags</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="members-section">
            <h3>Create New Tag</h3>
            
            <form onSubmit={handleCreateTag} className="tag-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Tag Name</label>
                  <input
                    type="text"
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    placeholder="e.g., Bug Fix, Feature, Urgent"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Color</label>
                  <div className="color-picker">
                    <div style={{ marginBottom: '8px', fontSize: '13px', color: 'var(--gray-600)' }}>
                      Custom Color
                    </div>
                    <input
                      type="color"
                      value={newTagColor}
                      onChange={(e) => setNewTagColor(e.target.value)}
                      className="color-input"
                    />
                    <div style={{ marginTop: '12px', marginBottom: '4px', fontSize: '13px', color: 'var(--gray-600)' }}>
                      Quick Select
                    </div>
                    <div className="color-presets">
                      {predefinedColors.map(color => (
                        <button
                          key={color}
                          type="button"
                          className={`color-preset ${newTagColor === color ? 'selected' : ''}`}
                          style={{ backgroundColor: color }}
                          onClick={() => setNewTagColor(color)}
                          title={`Select ${color}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">
                  Add Tag
                </button>
              </div>
            </form>
          </div>

          <div className="members-section">
            <h3>Your Tags ({tags.length})</h3>
            
            {loading ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--gray-500)' }}>
                Loading tags...
              </div>
            ) : tags.length === 0 ? (
              <div className="no-tags">
                No tags created yet<br />
                <small>Create your first tag above to get started!</small>
              </div>
            ) : (
              <div className="tags-grid">
                {tags.map(tag => (
                  <div key={tag.id} className="tag-item">
                    <span 
                      className="tag-preview"
                      style={{ 
                        backgroundColor: tag.color,
                        color: '#fff'
                      }}
                    >
                      {tag.name}
                    </span>
                    <button
                      className="tag-delete"
                      onClick={() => handleDeleteTag(tag.id)}
                      title={`Delete "${tag.name}" tag`}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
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

export default TagManagementModal;
