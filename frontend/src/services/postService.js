import api from './api';

export const postService = {
  async getPosts({ page = 1, limit = 10, userId } = {}) {
    const params = { page, limit };
    if (userId) params.userId = userId;
    const { data } = await api.get('/posts', { params });
    return data;
  },

  async createPost({ content, imageFile }) {
    const formData = new FormData();
    if (typeof content === 'string') formData.append('content', content);
    if (imageFile) formData.append('image', imageFile);

    const { data } = await api.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async deletePost(postId) {
    const { data } = await api.delete(`/posts/${postId}`);
    return data;
  },

  async likePost(postId) {
    const { data } = await api.post(`/posts/${postId}/like`);
    return data;
  },

  async unlikePost(postId) {
    const { data } = await api.post(`/posts/${postId}/unlike`);
    return data;
  },

  async getComments(postId) {
    const { data } = await api.get(`/posts/${postId}/comments`);
    return data;
  },

  async addComment(postId, text) {
    const { data } = await api.post(`/posts/${postId}/comments`, { text });
    return data;
  },
};
