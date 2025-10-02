import React, { useState, useEffect } from 'react';
import { boardService } from '../services/boardService';
import { userService } from '../services/userService';

const ManageMembersModal = ({ board, onClose, onUpdate }) => {
  const [allUsers, setAllUsers] = useState([]);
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

  const currentMemberIds = board?.members?.map(m => m.user.id) || [];
  const ownerId = board?.owner?.id;

  const filteredUsers = allUsers.filter(user =>
    user.id !== ownerId && 
    (user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     user.email?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleInviteMember = async (userId) => {
    setLoading(true);
    setError('');

    try {
      await boardService.inviteMember(board.id, { userId });
      onUpdate();

    } catch (err) {
      setError('Failed to add member');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Are you sure you want to remove this member from the board?')) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      await boardService.removeMember(board.id, memberId);
      onUpdate();
    } catch (err) {
      setError('Failed to remove member');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isMember = (userId) => currentMemberIds.includes(userId);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content manage-members-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Manage Board Members</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {error && <div className="error">{error}</div>}

          <div className="members-section">
            <h3>Current Members ({currentMemberIds.length})</h3>
            <div className="current-members-list">
              <div className="member-item owner">
                <div className="user-info">
                  <div className="user-avatar">
                    {(board.owner?.name || board.owner?.email).charAt(0).toUpperCase()}
                  </div>
                  <div className="user-details">
                    <span className="user-name">{board.owner?.name || board.owner?.email}</span>
                    <span className="user-role">Owner</span>
                  </div>
                </div>
              </div>

              {board.members?.map(member => (
                <div key={member.user.id} className="member-item">
                  <div className="user-info">
                    <div className="user-avatar">
                      {(member.user.name || member.user.email).charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                      <span className="user-name">{member.user.name || member.user.email}</span>
                      <span className="user-role">Member</span>
                    </div>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleRemoveMember(member.user.id)}
                    disabled={loading}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="members-section">
            <h3>Add Members</h3>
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
                    <span className="member-status">Already a member</span>
                  ) : (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleInviteMember(user.id)}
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
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageMembersModal;
