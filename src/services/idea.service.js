import api from '../api/axios';

// Get all idea
export const getAllIdea = async () => {
  const response = await api.get('/idea');
  return response.data.data;
};

// Get idea by ID
export const getIdeaById = async (id) => {
  const response = await api.get(`/idea/${id}`);
  return response.data.data;
};

// Create idea
export const createIdea = async (data) => {
  const response = await api.post('/idea', data);
  return response.data.data;
};

// Update idea
export const updateIdea = async (id, data) => {
  const response = await api.patch(`/idea/${id}`, data);
  return response.data.data;
};

// Delete idea
export const deleteIdea = async (id) => {
  const response = await api.delete(`/idea/${id}`);
  return response.data;
};

// ======= For Platform and media =========
// Get all content
export const getAllContent = async () => {
  const response = await api.get('/content');
  return response.data.data;
};

export const updateContent = async (id, data) => {
  const response = await api.patch(`/content/${id}`, data);
  return response.data.data;
};

export const deleteContent = async (id) => {
  const response = await api.delete(`/content/${id}`);
  return response.data.data;
};

// ======= For media upload =========

export const getMediaSign = async (ideaId) => {
  const response = await api.get(`idea/${ideaId}/media/sign`);
  return response.data.data;
};

export const createContentSubmission = async (data) => {
  const response = await api.post('/content/submission', data);
  return response.data.data;
};
