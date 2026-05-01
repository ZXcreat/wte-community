import api from './axios'

export const search = (q, params) => api.get('/search', { params: { q, ...params } })
