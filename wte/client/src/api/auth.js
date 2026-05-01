import api from './axios'

export const register = (data) => api.post('/register', data)
export const login = (data) => api.post('/login', data)
export const getUserInfo = () => api.get('/user/info')
export const updateProfile = (data) => api.put('/user/profile', data)
export const updatePassword = (data) => api.put('/user/password', data)
export const updateAvatar = (data) => api.put('/user/avatar', data)
export const getAvatarList = () => api.get('/avatar/list')
