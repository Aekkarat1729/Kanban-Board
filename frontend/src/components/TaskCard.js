import React, { useState } from 'react';
import { taskService } from '../services/kanbanService';

const TaskCard = ({ task, onUpdate, onTaskClick }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);

  const handleSave = async () => {
    try {
      await taskService.updateTask(task.id, { title });
      onUpdate();
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleCardClick = (e) => {
    e.stopPropagation();
    if (!isEditing && onTaskClick) {
      onTaskClick(task);
    }
  };

  const handleTitleClick = (e) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  return (
    <div className="task-content" onClick={handleCardClick}>
      {isEditing ? (
        <div onClick={(e) => e.stopPropagation()}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSave}
            onKeyPress={(e) => e.key === 'Enter' && handleSave()}
            autoFocus
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              fontSize: '14px',
              fontWeight: '500',
              padding: '4px 0',
              background: 'transparent',
              color: 'var(--color-primary)'
            }}
          />
        </div>
      ) : (
        <div>
          <div className="task-title" onClick={handleTitleClick}>
            {task.title}
          </div>
          
          {task.description && (
            <div className="task-description">{task.description}</div>
          )}
          
          {task.tags && task.tags.length > 0 && (
            <div className="task-tags">
              {task.tags.map(taskTag => (
                <span 
                  key={taskTag.tag.id} 
                  className="task-tag" 
                  style={{ 
                    backgroundColor: taskTag.tag.color || 'var(--gray-100)',
                    color: taskTag.tag.color ? '#fff' : 'var(--gray-700)'
                  }}
                >
                  {taskTag.tag.name}
                </span>
              ))}
              <button 
                className="add-tag-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onTaskClick && onTaskClick(task);
                }}
                title="Add tags"
              >
                +
              </button>
            </div>
          )}
          
          {(!task.tags || task.tags.length === 0) && (
            <div className="task-tags">
              <button 
                className="add-tag-btn no-tags"
                onClick={(e) => {
                  e.stopPropagation();
                  onTaskClick && onTaskClick(task);
                }}
                title="Add tags"
              >
                + Add tags
              </button>
            </div>
          )}
          
          {task.assignees && task.assignees.length > 0 && (
            <div className="task-assignees">
              {task.assignees.map((assignee, index) => (
                <div 
                  key={assignee.user.id} 
                  className="assignee-item"
                  title={assignee.user.name || assignee.user.email}
                >
                  <div 
                    className="user-avatar"
                    style={{
                      zIndex: task.assignees.length - index,
                    }}
                  >
                    {(assignee.user.name || assignee.user.email).charAt(0).toUpperCase()}
                  </div>
                  <span className="assignee-name">
                    {assignee.user.name || assignee.user.email}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskCard;
