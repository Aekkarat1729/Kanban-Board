import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useAuth } from '../context/AuthContext';
import { boardService } from '../services/boardService';
import { taskService } from '../services/kanbanService';
import TaskCard from '../components/TaskCard';
import CreateTaskModal from '../components/CreateTaskModal';
import TaskDetailModal from '../components/TaskDetailModal';
import TagManagementModal from '../components/TagManagementModal';
import EditBoardModal from '../components/EditBoardModal';
import ManageMembersModal from '../components/ManageMembersModal';
import ManageColumnModal from '../components/ManageColumnModal';


const SortableTask = ({ task, onUpdate, onTaskClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={`task-card ${isDragging ? 'dragging' : ''}`}
    >
      <div className="task-card-wrapper">
        <div className="drag-handle" {...listeners} style={{ cursor: 'grab' }}>
          ⋮⋮
        </div>
        <TaskCard task={task} onUpdate={onUpdate} onTaskClick={onTaskClick} />
      </div>
    </div>
  );
};


const SortableColumn = ({ column, tasks, boardMembers, onCreateTask, onUpdate, onTaskClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: column.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="kanban-column"
    >
      <div className="column-header">
        <div className="column-title-wrapper" {...listeners}>
          <span className="column-title">{column.title}</span>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={(e) => {
            e.stopPropagation();
            onCreateTask(column);
          }}
        >
          Add Task
        </button>
      </div>

      <SortableContext items={tasks.map(task => task.id)} strategy={verticalListSortingStrategy}>
        <div className="column-tasks">
          {tasks.map((task) => (
            <SortableTask 
              key={task.id} 
              task={task} 
              onUpdate={onUpdate} 
              onTaskClick={onTaskClick}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
};

const KanbanBoard = () => {
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState(null);
  const [activeTask, setActiveTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskDetail, setShowTaskDetail] = useState(false);
  const [showTagManagement, setShowTagManagement] = useState(false);
  const [showEditBoard, setShowEditBoard] = useState(false);
  const [showManageMembers, setShowManageMembers] = useState(false);
  const [showManageColumns, setShowManageColumns] = useState(false);

  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchBoard();

  }, [id, isAuthenticated, navigate]);

  const fetchBoard = async () => {
    try {
      const data = await boardService.getBoardById(id);
      setBoard(data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Board not found');
      } else {
        setError('Failed to fetch board');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = (column) => {
    setSelectedColumn(column);
    setShowCreateTask(true);
  };

  const handleTaskSubmit = async (taskData) => {
    try {
      await taskService.createTask(selectedColumn.id, taskData);
      fetchBoard();
      setShowCreateTask(false);
      setSelectedColumn(null);
    } catch (err) {
      console.error('Failed to create task:', err);
    }
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setShowTaskDetail(true);
  };

  const handleTaskDetailClose = () => {
    setShowTaskDetail(false);
    setSelectedTask(null);
  };

  const handleManageColumns = () => {
    setShowManageColumns(true);
  };

  const handleDragStart = (event) => {
    const { active } = event;
    const activeTask = board.columns
      .flatMap(col => col.tasks)
      .find(task => task.id === active.id);
    setActiveTask(activeTask);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;


    const sourceColumn = board.columns.find(col => 
      col.tasks.some(task => task.id === activeId)
    );
    
    if (!sourceColumn) return;

    const activeTask = sourceColumn.tasks.find(task => task.id === activeId);
    

    let destColumn = board.columns.find(col => col.id === overId);
    if (!destColumn) {

      destColumn = board.columns.find(col => 
        col.tasks.some(task => task.id === overId)
      );
    }

    if (!destColumn) return;

    if (sourceColumn.id === destColumn.id) {

      const oldIndex = sourceColumn.tasks.findIndex(task => task.id === activeId);
      const newIndex = sourceColumn.tasks.findIndex(task => task.id === overId);
      
      if (oldIndex !== newIndex) {
        const newTasks = arrayMove(sourceColumn.tasks, oldIndex, newIndex);
        

        const updatedColumns = board.columns.map(col => {
          if (col.id === sourceColumn.id) {
            return { ...col, tasks: newTasks };
          }
          return col;
        });

        setBoard({ ...board, columns: updatedColumns });


        try {
          await taskService.reorderTasks(
            sourceColumn.id,
            newTasks.map((task, index) => ({ id: task.id, position: index }))
          );
        } catch (err) {
          console.error('Failed to reorder tasks:', err);
          fetchBoard(); 
        }
      }
    } else {

      const newSourceTasks = sourceColumn.tasks.filter(task => task.id !== activeId);
      const newDestTasks = [...destColumn.tasks, activeTask];


      const updatedColumns = board.columns.map(col => {
        if (col.id === sourceColumn.id) {
          return { ...col, tasks: newSourceTasks };
        }
        if (col.id === destColumn.id) {
          return { ...col, tasks: newDestTasks };
        }
        return col;
      });

      setBoard({ ...board, columns: updatedColumns });


      try {
        await taskService.moveTask(activeId, {
          columnId: destColumn.id,
          position: newDestTasks.length - 1
        });
      } catch (err) {
        console.error('Failed to move task:', err);
        fetchBoard(); 
      }
    }
  };

  if (!isAuthenticated) return null;
  if (loading) return <div className="kanban-board"><div className="loading">Loading board...</div></div>;
  if (error) return <div className="kanban-board"><p className="error" style={{color: 'var(--error)', textAlign: 'center', padding: 'var(--space-2xl)'}}>{error}</p></div>;
  if (!board) return <div className="kanban-board"><p style={{color: 'var(--color-secondary)', textAlign: 'center', padding: 'var(--space-2xl)'}}>Board not found</p></div>;

  return (
    <div className="kanban-board">
      <div className="board-header">
        <h1 className="board-title">{board.title}</h1>
        <div className="board-actions">
          <button 
            className="btn btn-secondary"
            onClick={() => setShowEditBoard(true)}
          >
            Edit Board
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowManageMembers(true)}
          >
            Manage Members
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowTagManagement(true)}
          >
            Manage Tags
          </button>
          <button 
            className="btn btn-primary"
            onClick={handleManageColumns}
          >
            Manage Columns
          </button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="board-columns">
          {board.columns.map((column) => (
            <SortableColumn
              key={column.id}
              column={column}
              tasks={column.tasks}
              boardMembers={[board.owner, ...board.members.map(m => m.user)]}
              onCreateTask={handleCreateTask}
              onUpdate={fetchBoard}
              onTaskClick={handleTaskClick}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? <TaskCard task={activeTask} onUpdate={() => {}} /> : null}
        </DragOverlay>
      </DndContext>

      {showCreateTask && selectedColumn && (
        <CreateTaskModal
          column={selectedColumn}
          boardMembers={[board.owner, ...board.members.map(m => m.user)]}
          onClose={() => {
            setShowCreateTask(false);
            setSelectedColumn(null);
          }}
          onSubmit={handleTaskSubmit}
        />
      )}

      {showTaskDetail && selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          boardMembers={[board.owner, ...board.members.map(m => m.user)]}
          onClose={handleTaskDetailClose}
          onUpdate={fetchBoard}
        />
      )}

      <TagManagementModal
        isOpen={showTagManagement}
        onClose={() => setShowTagManagement(false)}
        boardId={id}
        onTagsUpdate={fetchBoard}
      />

      {showEditBoard && (
        <EditBoardModal
          board={board}
          onClose={() => setShowEditBoard(false)}
          onUpdate={fetchBoard}
        />
      )}

      {showManageMembers && (
        <ManageMembersModal
          board={board}
          onClose={() => setShowManageMembers(false)}
          onUpdate={fetchBoard}
        />
      )}

      {showManageColumns && (
        <ManageColumnModal
          board={board}
          onClose={() => setShowManageColumns(false)}
          onUpdate={fetchBoard}
        />
      )}
    </div>
  );
};

export default KanbanBoard;
