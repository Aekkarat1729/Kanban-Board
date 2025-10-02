import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { boardService } from '../services/boardService';
import CreateBoardModal from '../components/CreateBoardModal';
import EditBoardModal from '../components/EditBoardModal';

const BoardList = () => {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedBoard, setSelectedBoard] = useState(null);

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    fetchBoards();
  }, [isAuthenticated, navigate]);

  const fetchBoards = async () => {
    try {
      const data = await boardService.getBoards();
      setBoards(data);
    } catch (err) {
      setError('Failed to fetch boards');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBoard = async (boardData) => {
    try {
      await boardService.createBoard(boardData);
      fetchBoards(); 
      setShowCreateModal(false);
    } catch (err) {
      console.error('Failed to create board:', err);
    }
  };

  const handleDeleteBoard = async (boardId) => {
    if (window.confirm('Are you sure you want to delete this board?')) {
      try {
        await boardService.deleteBoard(boardId);
        fetchBoards(); 
      } catch (err) {
        console.error('Failed to delete board:', err);
      }
    }
  };

  const handleEditBoard = (board) => {
    setSelectedBoard(board);
    setShowEditModal(true);
  };

  const handleUpdateBoard = () => {
    fetchBoards();
    setShowEditModal(false);
    setSelectedBoard(null);
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="container">
      <div className="boards-header">
        
        <button 
          className="btn btn-outline btn-sm"
          onClick={() => setShowCreateModal(true)}
        >
          Create Board
        </button>
      </div>

      {loading && <div className="loading">Loading boards...</div>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <div className="boards-grid">
          {boards.length === 0 ? (
            <div className="no-boards">
              <h3>No boards found</h3>
              <p>Create your first board to get started with project management!</p>
            </div>
          ) : (
            boards.map((board) => (
              <div key={board.id} className="board-card" onClick={() => navigate(`/boards/${board.id}`)} style={{cursor: 'pointer'}}>
                <div className="board-card-header">
                  <h3>
                    <span style={{color: 'var(--gray-800)', textDecoration: 'none', fontWeight: '600', fontSize: '18px'}}>
                      {board.title}
                    </span>
                  </h3>
                  <div className="board-actions">
                    <button 
                      className="btn btn-outline btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditBoard(board);
                      }}
                      title="Edit board"
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-outline btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteBoard(board.id);
                      }}
                      title="Delete board"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                
                {board.description && (
                  <p className="board-description">{board.description}</p>
                )}
                
                <div className="board-meta">
                  <span className="board-owner">
                    Owner: {board.owner.name || board.owner.email}
                  </span>
                  <span className="board-members">
                    {board.members.length + 1} members
                  </span>
                  <span className="board-created">
                    Created: {new Date(board.createdAt).toLocaleDateString()}
                  </span>
                  {board.updatedAt !== board.createdAt && (
                    <span className="board-updated">
                      Updated: {new Date(board.updatedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showCreateModal && (
        <CreateBoardModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateBoard}
        />
      )}

      {showEditModal && selectedBoard && (
        <EditBoardModal
          board={selectedBoard}
          onClose={() => {
            setShowEditModal(false);
            setSelectedBoard(null);
          }}
          onUpdate={handleUpdateBoard}
        />
      )}
    </div>
  );
};

export default BoardList;
