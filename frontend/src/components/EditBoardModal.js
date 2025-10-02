import React, { useState, useEffect } from 'react';
import { boardService } from '../services/boardService';
import { userService } from '../services/userService';

const EditBoardModal = ({ board, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    title: board?.title || '',
    description: board?.description || ''
  });
  const [allUsers, setAllUsers] = useState([]);
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);

  useEffect(() => {
    if (board?.members) {
      const memberIds = board.members.map(m => m.user.id);
      setSelectedMemberIds(memberIds);
    }
  }, [board?.members]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAllUsers();
  }, []);

  const fetchAllUsers = async () => {
    try {
      const users = await userService.getAllUsers();
      setAllUsers(users);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setError('Failed to load users');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleMemberChange = (userId) => {
    setSelectedMemberIds(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {

      await boardService.updateBoard(board.id, {
        title: formData.title,
        description: formData.description
      });


      const existingMemberIds = board.members?.map(m => m.user.id) || [];


      const newMembers = selectedMemberIds.filter(id => !existingMemberIds.includes(id));
      for (const memberId of newMembers) {
        try {
          await boardService.inviteMember(board.id, { userId: memberId });
        } catch (err) {
          console.error(`Failed to add member ${memberId}:`, err);
        }
      }


      const removedMembers = existingMemberIds.filter(id => !selectedMemberIds.includes(id));
      for (const memberId of removedMembers) {
        try {
          await boardService.removeMember(board.id, memberId);
        } catch (err) {
          console.error(`Failed to remove member ${memberId}:`, err);
        }
      }

      onUpdate();
      onClose();
    } catch (err) {
      setError('Failed to update board');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };


  const currentMemberIds = selectedMemberIds;
  const ownerId = board?.owner?.id;


  const currentMembers = allUsers.filter(user => selectedMemberIds.includes(user.id));

  const filteredUsers = allUsers.filter(user =>
    user.id !== ownerId && 
    (user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     user.email?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const isMember = (userId) => currentMemberIds.includes(userId);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content edit-board-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Board</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="error">{error}</div>}

            
            <div className="form-section">
              <div className="section-header">
                <h3>Board Information</h3>
              </div>

              <div className="form-group">
                <label htmlFor="title">
                  Board Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  autoFocus
                  placeholder="Enter board title..."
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
                  rows={3}
                  placeholder="Add a description for your board..."
                />
              </div>
            </div>

            
            <div className="form-section">
              <div className="section-header">
                <h3>Board Creator</h3>
              </div>

              <div className="creator-info">
                <div className="user-info">
                  <div className="user-avatar owner-avatar">
                    {(board.owner?.name || board.owner?.email).charAt(0).toUpperCase()}
                  </div>
                  <div className="user-details">
                    <span className="user-name">{board.owner?.name || board.owner?.email}</span>
                    <span className="user-role owner-role">Board Owner</span>
                  </div>
                </div>
              </div>
            </div>

           
            <div className="form-section">
              <div className="section-header">
                <h3>Current Members</h3>
                <span className="section-count">{selectedMemberIds.length + 1} members</span>
              </div>

              <div className="current-members-list">
               
                <div className="member-item owner">
                  <div className="user-info">
                    <div className="user-avatar owner-avatar">
                      {(board.owner?.name || board.owner?.email).charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                      <span className="user-name">{board.owner?.name || board.owner?.email}</span>
                      <span className="user-role">Owner</span>
                    </div>
                  </div>
                </div>

               
                {currentMembers.map(member => (
                  <div key={member.id} className="member-item">
                    <div className="user-info">
                      <div className="user-avatar">
                        {(member.name || member.email).charAt(0).toUpperCase()}
                      </div>
                      <div className="user-details">
                        <span className="user-name">{member.name || member.email}</span>
                        <span className="user-role">Member</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleMemberChange(member.id)}
                      disabled={loading}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                {currentMembers.length === 0 && (
                  <div className="empty-state">
                    <p>No additional members yet</p>
                    <small>Add members below</small>
                  </div>
                )}
              </div>
            </div>

            
            <div className="form-section">
              <div className="section-header">
                <h3>Add Members</h3>
              </div>

              <div className="search-container">
                <input
                  type="text"
                  placeholder="Search users by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>

              <div className="available-users-list">
                {filteredUsers.map(user => (
                  <div key={user.id} className="member-item">
                    <div className="user-info">
                      <div className="user-avatar">
                        {(user.name || user.email).charAt(0).toUpperCase()}
                      </div>
                      <div className="user-details">
                        <span className="user-name">{user.name || user.email}</span>
                        <span className="user-email">{user.email}</span>
                      </div>
                    </div>
                    {isMember(user.id) ? (
                      <span className="member-status">✓ Member</span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleMemberChange(user.id)}
                        disabled={loading}
                      >
                        {loading ? 'Adding...' : 'Add'}
                      </button>
                    )}
                  </div>
                ))}

                {filteredUsers.length === 0 && searchTerm && (
                  <div className="no-results">No users found matching "{searchTerm}"</div>
                )}
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Board'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBoardModal;
