import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

export const api = axios.create({ baseURL: BASE_URL });

export async function apiGet(path) {
  const { data } = await api.get(path);
  return data;
}

export async function apiPost(path, body) {
  const { data } = await api.post(path, body);
  return data;
}

export async function apiPut(path, body) {
  const { data } = await api.put(path, body);
  return data;
}

export default api;