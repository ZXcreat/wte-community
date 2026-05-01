import { useEffect, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Plus, MessageSquare, Eye, ArrowLeft, Trash2 } from 'lucide-react'
import { getTopicDetail, deleteTopic } from '../api/topic'
import { getPostsByTopic } from '../api/post'
import { useAuth } from '../contexts/AuthContext'
import { useLocale } from '../contexts/LocaleContext'
import { formatRelativeTime } from '../utils/timeFormat'

export default function TopicDetail() {
  const { topicId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { t } = useLocale()

  const [topic, setTopic] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  const handleDeleteTopic = async () => {
    if (!window.confirm(t('deleteTopicConfirm') || '确定要删除这个话题吗？此操作不可恢复。')) {
      return
    }
    try {
      console.log('Deleting topic:', topicId)
      const response = await deleteTopic(topicId)
      console.log('Delete response:', response)
      navigate('/')
    } catch (error) {
      console.error('Failed to delete topic:', error)
      console.error('Error response:', error.response)
      console.error('Error status:', error.response?.status)
      console.error('Error data:', error.response?.data)
      const errorMsg = error.response?.data?.error || t('deleteTopicFailed') || '删除话题失败'
      alert(errorMsg)
    }
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [topicRes, postsRes] = await Promise.all([
        getTopicDetail(topicId),
        getPostsByTopic(topicId),
      ])
      setTopic(topicRes.data)
      setPosts(postsRes.data.posts || [])
    } catch (error) {
      console.error('Failed to fetch topic:', error)
    } finally {
      setLoading(false)
    }
  }, [topicId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // 当页面重新获得焦点时刷新数据（比如从帖子详情返回时）
  useEffect(() => {
    const handleFocus = () => {
      fetchData()
    }

    window.addEventListener('focus', handleFocus)
    return () => {
      window.removeEventListener('focus', handleFocus)
    }
  }, [fetchData])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
      </div>
    )
  }

  if (!topic) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-[var(--color-text-secondary)]">话题不存在</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text)] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>返回</span>
      </button>

      {/* Topic Header */}
      <div className="card rounded-2xl p-8 mb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[var(--color-text)] mb-4">{topic.name}</h1>
            <p className="text-[var(--color-text-secondary)] mb-4">{topic.description}</p>
            <div className="flex items-center space-x-4 text-sm text-[var(--color-text-secondary)]">
              <div className="flex items-center space-x-2">
                <img
                  src={topic.user?.avatar}
                  alt={topic.user?.username}
                  className="w-6 h-6 rounded-full"
                />
                <span>{topic.user?.username}</span>
              </div>
              <span>·</span>
              <span>{formatRelativeTime(topic.created_at)} 创建</span>
              <span>·</span>
              <span>{topic.post_count || 0} 个帖子</span>
            </div>
          </div>
          {user && (
            <div className="flex items-center space-x-3">
              {String(user.id) === String(topic.user?.id) && (
                <button
                  onClick={handleDeleteTopic}
                  className="flex items-center space-x-2 px-6 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                  <span>{t('deleteTopic') || '删除话题'}</span>
                </button>
              )}
              <Link
                to={`/topics/${topicId}/posts/new`}
                className="flex items-center space-x-2 px-6 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span>{t('createPost') || '创建帖子'}</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="card rounded-2xl p-12 text-center">
            <div className="w-24 h-24 mx-auto mb-4 bg-[var(--color-border)] rounded-full flex items-center justify-center">
              <MessageSquare className="w-12 h-12 text-[var(--color-text-secondary)]" />
            </div>
            <h3 className="text-lg font-medium text-[var(--color-text)] mb-2">暂无帖子</h3>
            <p className="text-[var(--color-text-secondary)] mb-6">成为第一个发布帖子的人吧！</p>
            {user && (
              <Link
                to={`/topics/${topicId}/posts/new`}
                className="inline-flex items-center space-x-2 px-6 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span>发布帖子</span>
              </Link>
            )}
          </div>
        ) : (
          posts.map((post) => (
            <Link
              key={post.id}
              to={`/topics/${topicId}/posts/${post.id}`}
              className="block card rounded-xl p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-[var(--color-text)] mb-4">
                    {post.title}
                  </h3>
                  <div className="flex items-center space-x-4 text-sm text-[var(--color-text-secondary)]">
                    <div className="flex items-center space-x-2">
                      <img
                        src={post.user?.avatar}
                        alt={post.user?.username}
                        className="w-6 h-6 rounded-full"
                      />
                      <span>{post.user?.username}</span>
                    </div>
                    <span>·</span>
                    <span>{formatRelativeTime(post.created_at)}</span>
                    <span>·</span>
                    <div className="flex items-center space-x-1">
                      <Eye className="w-4 h-4" />
                      <span>{post.view_count || 0}</span>
                    </div>
                    <span>·</span>
                    <div className="flex items-center space-x-1">
                      <MessageSquare className="w-4 h-4" />
                      <span>{post.comment_count || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
