import axios from 'axios';

const api = axios.create({
  baseURL: 'http://10.110.12.17:3000'
});

export const getFotos = () => api.get('/fotos');
export const addFoto = (foto) => api.post('/fotos', foto);
export const updateFoto = (id, foto) => api.put(`/fotos/${id}`, foto);
export const deleteFoto = (id) => api.delete(`/fotos/${id}`);
