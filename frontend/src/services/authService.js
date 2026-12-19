import api from './api';

export const authService = {
  async signup({ username, email, password }) {
    const { data } = await api.post('/auth/signup', { username, email, password });
    return data;
  },

  async login({ email, password }) {
    const { data } = await api.post('/auth/login', { email, password });
    return data;
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data;
  },

  async updateProfile({ username, bio, profileImageFile }) {
    const formData = new FormData();
    if (typeof username === 'string') formData.append('username', username);
    if (typeof bio === 'string') formData.append('bio', bio);
    if (profileImageFile) formData.append('profileImage', profileImageFile);

    const { data } = await api.put('/auth/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};
