import api from './api';

export const tagService = {

  getTags: (boardId) => {
    return api.get(`/tags/board/${boardId}`);
  },


  createTag: (tagData) => {
    return api.post('/tags', tagData);
  },


  updateTag: (tagId, tagData) => {
    return api.put(`/tags/${tagId}`, tagData);
  },


  deleteTag: (tagId) => {
    return api.delete(`/tags/${tagId}`);
  },


  getAllTags: () => {
    return api.get('/tags');
  }
};

export default tagService;
