import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
}

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getBatchProgress: () => api.get('/admin/batch-progress'),
  getUsers: () => api.get('/admin/users'),
  createUser: (data) => api.post('/admin/create-user', data),
  updateUser: (id, data) => api.put(`/admin/update-user/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/delete-user/${id}`),
  getBatches: () => api.get('/admin/batches'),
  assignBatch: (batchId, trainerId) => api.put(`/admin/assign-batch/${batchId}/trainer/${trainerId}`),
}

export const trainerAPI = {
  getAllBatches: () => api.get('/trainer/all-batches'),
  createBatch: (data) => api.post('/trainer/create-batch', data),
  updateBatch: (id, data) => api.put(`/trainer/update-batch/${id}`, data),
  getActivities: (batchId) => api.get(`/trainer/activities/${batchId}`),
  addActivity: (data) => api.post('/trainer/add-activity', data),
  getTopics: (batchId) => api.get(`/trainer/topics/${batchId}`),
  addTopic: (data) => api.post('/trainer/add-topic', data),
  completeTopic: (id) => api.put(`/trainer/complete-topic/${id}`),
  sendNotification: (batchId, message) => api.post(`/trainer/send-notification/${batchId}`, message),
}

export default api
