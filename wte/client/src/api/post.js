import api from './axios'

// 用于跟踪当前页面加载周期内已经增加过浏览数的帖子
const viewedPostsInSession = new Set()

export const getPostsByTopic = (topicId, params) => api.get(`/topics/${topicId}/posts`, { params })

export const getPostDetail = (id) => {
  const key = String(id)

  // 如果当前会话中已经浏览过该帖子，跳过计数
  if (viewedPostsInSession.has(key)) {
    return api.get(`/posts/${id}?noview=1`)
  }

  // 标记为已浏览
  viewedPostsInSession.add(key)
  return api.get(`/posts/${id}`)
}

// 清除浏览记录（用于测试或需要重新计数时）
export const clearViewedPosts = () => {
  viewedPostsInSession.clear()
}

export const createPost = (topicId, data) => api.post(`/topics/${topicId}/posts`, data)
export const updatePost = (id, data) => api.put(`/posts/${id}`, data)
export const deletePost = (id) => api.delete(`/posts/${id}`)
