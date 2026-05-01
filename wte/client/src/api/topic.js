import api from './axios'

export const getTopics = (params) => api.get('/topics', { params })
export const getTopicDetail = (id) => api.get(`/topics/${id}`)
export const createTopic = (data) => api.post('/topics', data)
export const deleteTopic = (id) => api.delete(`/topics/${id}`)
