import axios from "axios";

const api = axios.create({
  baseURL: "https://movienew.cybersoft.edu.vn/api/",
});

api.interceptors.request.use((config) => {
  const user = localStorage.getItem("USER_ADMIN");
  const accessToken = user ? JSON.parse(user).accessToken : "";
  config.headers = {
    ...config.headers,
    TokenCybersoft:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0ZW5Mb3AiOiJCb290Y2FtcCA5MiIsIkhldEhhblN0cmluZyI6IjEzLzA4LzIwMjYiLCJIZXRIYW5UaW1lIjoiMTc4NjU3OTIwMDAwMCIsIm5iZiI6MTc2MTMyODgwMCwiZXhwIjoxNzg2NzMwNDAwfQ.EVIGXFIp0tF-QYHI4FO4gV5_yQsGy47QyTW052rjt3A",
      Authorization: `Bearer ${accessToken}`,
  };
  return config;
});

export default api;
