
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export async function checkBackend() {
  const response = await api.get("/");
  return response.data;
}

export async function sendChatMessage(message) {
  const response = await api.post("/api/chat", { message });
  return response.data;
}
