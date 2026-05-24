import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

export async function scanId(imageFile) {
  const formData = new FormData();
  formData.append('image', imageFile);
  const { data } = await api.post('/scan', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function sendChat(history, language = 'English') {
  const { data } = await api.post('/chat', { history, language });
  return data;
}

export async function savePatient(record) {
  const { data } = await api.post('/save', record);
  return data;
}

export default api;
