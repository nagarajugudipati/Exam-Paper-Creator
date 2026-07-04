import axios from 'axios';

const API_BASE = 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const folderService = {
  getAll: () => api.get('/folders').then(res => res.data),
  save: (folder) => api.post('/folders', folder).then(res => res.data),
  delete: (id) => api.delete(`/folders/${id}`)
};

export const paperService = {
  getAll: () => api.get('/papers').then(res => res.data),
  getById: (id) => api.get(`/papers/${id}`).then(res => res.data),
  save: (paper) => api.post('/papers', paper).then(res => res.data),
  delete: (id) => api.delete(`/papers/${id}`)
};
