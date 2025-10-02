import api from './api';

export const taskService = {
  createTask: async (columnId, taskData) => {
    const response = await api.post(`/tasks/column/${columnId}`, taskData);
    return response.data;
  },

  updateTask: async (taskId, taskData) => {
    const response = await api.put(`/tasks/${taskId}`, taskData);
    return response.data;
  },

  deleteTask: async (taskId) => {
    const response = await api.delete(`/tasks/${taskId}`);
    return response.data;
  },

  moveTask: async (taskId, moveData) => {
    const response = await api.put(`/tasks/${taskId}/move`, moveData);
    return response.data;
  },

  reorderTasks: async (columnId, tasks) => {
    const response = await api.post(`/tasks/column/${columnId}/reorder`, { tasks });
    return response.data;
  }
};

export const columnService = {
  createColumn: async (boardId, columnData) => {
    const response = await api.post(`/columns/board/${boardId}`, columnData);
    return response.data;
  },

  updateColumn: async (columnId, columnData) => {
    const response = await api.put(`/columns/${columnId}`, columnData);
    return response.data;
  },

  deleteColumn: async (columnId) => {
    const response = await api.delete(`/columns/${columnId}`);
    return response.data;
  },

  reorderColumns: async (boardId, columns) => {
    const response = await api.post(`/columns/board/${boardId}/reorder`, { columns });
    return response.data;
  }
};

export const tagService = {
  getTags: async () => {
    const response = await api.get('/tags');
    return response.data;
  },

  createTag: async (tagData) => {
    const response = await api.post('/tags', tagData);
    return response.data;
  },

  updateTag: async (tagId, tagData) => {
    const response = await api.put(`/tags/${tagId}`, tagData);
    return response.data;
  },

  deleteTag: async (tagId) => {
    const response = await api.delete(`/tags/${tagId}`);
    return response.data;
  }
};
