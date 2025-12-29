import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export const containerService = {
  // 获取所有容器
  getAllContainers: async () => {
    const response = await api.get('/containers');
    return response.data;
  },

  // 创建容器（使用更长的超时时间，因为需要拉取镜像）
  createContainer: async (data) => {
    const response = await api.post('/containers', data, {
      timeout: 300000, // 5 分钟超时，足够拉取大镜像
    });
    return response.data;
  },

  // 启动容器
  startContainer: async (id) => {
    const response = await api.post(`/containers/${id}/start`);
    return response.data;
  },

  // 停止容器
  stopContainer: async (id) => {
    const response = await api.post(`/containers/${id}/stop`);
    return response.data;
  },

  // 重启容器
  restartContainer: async (id) => {
    const response = await api.post(`/containers/${id}/restart`);
    return response.data;
  },

  // 生成删除令牌
  getDeleteToken: async (id) => {
    const response = await api.post(`/containers/${id}/delete-token`);
    return response.data;
  },

  // 删除容器
  deleteContainer: async (id, removeVolume = false, password) => {
    const response = await api.delete(`/containers/${id}?removeVolume=${removeVolume}&password=${password}`);
    return response.data;
  },

  // 获取容器统计信息
  getContainerStats: async (id) => {
    const response = await api.get(`/containers/${id}/stats`);
    return response.data;
  },

  // 获取容器日志
  getContainerLogs: async (id) => {
    const response = await api.get(`/containers/${id}/logs`);
    return response.data;
  },

  // 获取中间件配置
  getMiddlewareConfigs: async () => {
    const response = await api.get('/middleware-configs');
    return response.data;
  },

  // 获取系统配置
  getConfig: async () => {
    const response = await api.get('/config');
    return response.data;
  },

  // 更新系统配置
  updateConfig: async (config) => {
    const response = await api.put('/config', config);
    return response.data;
  },
};

export default api;
