import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, MessageSquare, Eye, TrendingUp, Clock } from 'lucide-react'
import { getTopics } from '../api/topic'
import { search } from '../api/search'
import { useAuth } from '../contexts/AuthContext'
import { useLocale } from '../contexts/LocaleContext'
import CreateTopicModal from '../components/CreateTopicModal'
import { formatRelativeTime } from '../utils/timeFormat'

export default function Home() {
  const { user } = useAuth()
  const { t } = useLocale()
  const [searchParams] = useSearchParams()
  const searchQuery = searchParams.get('search') || ''

  const [topics, setTopics] = useState([])
  const [hotTopics, setHotTopics] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [activeTab, setActiveTab] = useState('hot')

  useEffect(() => {
    fetchData()
  }, [searchQuery, activeTab])

  // 单独获取热门话题用于侧边栏
  useEffect(() => {
    fetchHotTopics()
  }, [])

  const fetchHotTopics = async () => {
    try {
      const res = await getTopics({ sort: 'hot', page_size: 5 })
      setHotTopics(res.data.topics || [])
    } catch (error) {
      console.error('Failed to fetch hot topics:', error)
    }
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      if (searchQuery) {
        const res = await search(searchQuery)
        setTopics(res.data.topics || [])
        setPosts(res.data.posts || [])
      } else {
        const res = await getTopics({ sort: activeTab })
        setTopics(res.data.topics || [])
        setPosts([])
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {searchQuery ? (
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-[var(--color-text)]">
                {t('searchResult')}: "{searchQuery}"
              </h1>
              <p className="text-[var(--color-text-secondary)] mt-1">
                {t('foundTopics').replace('{count}', topics.length)}, {t('foundPosts').replace('{count}', posts.length)}
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setActiveTab('hot')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === 'hot'
                      ? 'bg-red-500 text-white'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>{t('hot')}</span>
                </button>
                <button
                  onClick={() => setActiveTab('latest')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === 'latest'
                      ? 'bg-red-500 text-white'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>{t('latest')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Topics List */}
          {!searchQuery && (
            <div className="space-y-4">
              {topics.map((topic) => (
                <Link
                  key={topic.id}
                  to={`/topics/${topic.id}`}
                  className="block card rounded-xl p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <img
                          src={topic.user?.avatar}
                          alt={topic.user?.username}
                          className="w-10 h-10 rounded-full"
                        />
                        <div>
                          <h3 className="font-semibold text-[var(--color-text)]">
                            {topic.name}
                          </h3>
                          <p className="text-sm text-[var(--color-text-secondary)]">
                            {topic.user?.username} · {formatRelativeTime(topic.created_at)}
                          </p>
                        </div>
                      </div>
                      <p className="text-[var(--color-text-secondary)] line-clamp-2">
                        {topic.description}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4 text-[var(--color-text-secondary)]">
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="w-4 h-4" />
                        <span>{topic.post_count || 0}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Search Results */}
          {searchQuery && (
            <div className="space-y-4">
              {topics.length === 0 && posts.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-[var(--color-text-secondary)]">{t('noResults')}</p>
                </div>
              )}

              {topics.map((topic) => (
                <Link
                  key={topic.id}
                  to={`/topics/${topic.id}`}
                  className="block card rounded-xl p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <img
                      src={topic.user?.avatar}
                      alt={topic.user?.username}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <h3 className="font-semibold text-[var(--color-text)]">
                        {topic.name}
                      </h3>
                      <p className="text-sm text-[var(--color-text-secondary)]">
                        {topic.user?.username}
                      </p>
                    </div>
                  </div>
                  <p className="text-[var(--color-text-secondary)]">{topic.description}</p>
                </Link>
              ))}

              {posts.map((post) => (
                <Link
                  key={post.id}
                  to={`/topics/${post.topic_id}/posts/${post.id}`}
                  className="block card rounded-xl p-6 hover:shadow-lg transition-shadow"
                >
                  <h3 className="font-semibold text-[var(--color-text)] mb-3">{post.title}</h3>
                  <div className="flex items-center space-x-4 text-sm text-[var(--color-text-secondary)]">
                    <span>{post.user?.username}</span>
                    <span>{formatRelativeTime(post.created_at)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Create Topic Button */}
          {user && !searchQuery && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>{t('createTopic')}</span>
            </button>
          )}

          {/* Hot Topics */}
          {!searchQuery && (
            <div className="card rounded-xl p-6">
              <h2 className="font-semibold text-[var(--color-text)] mb-4">{t('hotTopics')}</h2>
              <div className="space-y-3">
                {hotTopics.map((topic, index) => (
                  <Link
                    key={topic.id}
                    to={`/topics/${topic.id}`}
                    className="flex items-center space-x-3 group"
                  >
                    <span className={`w-6 h-6 flex items-center justify-center rounded text-sm font-medium ${
                      index < 3 ? 'bg-red-500 text-white' : 'bg-[var(--color-border)] text-[var(--color-text-secondary)]'
                    }`}>
                      {index + 1}
                    </span>
                    <span className="text-[var(--color-text)] group-hover:text-red-500 transition-colors line-clamp-1">
                      {topic.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Topic Modal */}
      {showCreateModal && (
        <CreateTopicModal onClose={() => setShowCreateModal(false)} onSuccess={fetchData} />
      )}
    </div>
  )
}
