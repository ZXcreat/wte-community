import { useEffect, useState, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, MessageSquare, Eye, Send, MoreHorizontal, Trash2 } from 'lucide-react'
import { getPostDetail, deletePost } from '../api/post'
import { getComments, createComment, deleteComment } from '../api/comment'
import { useAuth } from '../contexts/AuthContext'
import { formatRelativeTime } from '../utils/timeFormat'
import MarkdownRenderer from '../components/MarkdownRenderer'

export default function PostDetail() {
  const { topicId, postId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const hasViewedRef = useRef(false)

  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [commentContent, setCommentContent] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    // 重置ref，确保每次进入帖子页面都能增加浏览数
    hasViewedRef.current = false
    fetchData()
  }, [postId])

  const fetchData = async () => {
    setLoading(true)
    try {
      // 使用ref防止React严格模式下的重复计数
      // 只有第一次请求增加浏览数，后续请求（如同一渲染周期的第二次）跳过
      const shouldSkipViewCount = hasViewedRef.current

      const [postRes, commentsRes] = await Promise.all([
        getPostDetail(postId, shouldSkipViewCount),
        getComments(postId),
      ])

      // 标记已经请求过，防止同一渲染周期内的重复计数
      if (!shouldSkipViewCount) {
        hasViewedRef.current = true
      }

      setPost(postRes.data)
      setComments(commentsRes.data.comments || [])
    } catch (error) {
      console.error('Failed to fetch post:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitComment = async (e) => {
    e.preventDefault()
    if (!commentContent.trim()) return

    setSubmitting(true)
    try {
      await createComment(postId, {
        content: commentContent,
        parent_id: replyTo?.id || null,
      })
      setCommentContent('')
      setReplyTo(null)
      fetchData()
    } catch (error) {
      console.error('Failed to create comment:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    if (!confirm('确定要删除这条评论吗？')) return

    try {
      await deleteComment(commentId)
      fetchData()
    } catch (error) {
      console.error('Failed to delete comment:', error)
    }
  }

  const handleDeletePost = async () => {
    if (!confirm('确定要删除这个帖子吗？')) return

    try {
      await deletePost(postId)
      navigate(`/topics/${topicId}`)
    } catch (error) {
      console.error('Failed to delete post:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <p className="text-[var(--color-text-secondary)]">帖子不存在</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text)] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>返回</span>
      </button>

      {/* Post Content */}
      <article className="card rounded-2xl p-8 mb-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center space-x-3">
            <img
              src={post.user?.avatar}
              alt={post.user?.username}
              className="w-12 h-12 rounded-full"
            />
            <div>
              <h3 className="font-semibold text-[var(--color-text)]">{post.user?.username}</h3>
              <p className="text-sm text-[var(--color-text-secondary)]">
                {formatRelativeTime(post.created_at)}
              </p>
            </div>
          </div>
          {user && user.id === post.user?.id && (
            <button
              onClick={handleDeletePost}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>

        <h1 className="text-3xl font-bold text-[var(--color-text)] mb-6">{post.title}</h1>

        <div className="text-[var(--color-text)]">
          <MarkdownRenderer content={post.content} />
        </div>

        <div className="flex items-center space-x-6 mt-8 pt-6 border-t border-[var(--color-border)]">
          <div className="flex items-center space-x-2 text-[var(--color-text-secondary)]">
            <Eye className="w-5 h-5" />
            <span>{post.view_count || 0} 次查看</span>
          </div>
          <div className="flex items-center space-x-2 text-[var(--color-text-secondary)]">
            <MessageSquare className="w-5 h-5" />
            <span>{post.comment_count || 0} 条评论</span>
          </div>
        </div>
      </article>

      {/* Comments Section */}
      <div className="card rounded-2xl p-8">
        <h2 className="text-xl font-bold text-[var(--color-text)] mb-6">
          评论 ({post.comment_count || 0})
        </h2>

        {/* Comment Input */}
        {user ? (
          <form onSubmit={handleSubmitComment} className="mb-8">
            {replyTo && (
              <div className="flex items-center justify-between mb-2 p-2 bg-[var(--color-border)] rounded-lg">
                <span className="text-sm text-[var(--color-text-secondary)]">
                  回复 @{replyTo.user?.username}
                </span>
                <button
                  type="button"
                  onClick={() => setReplyTo(null)}
                  className="text-sm text-red-500 hover:text-red-600"
                >
                  取消
                </button>
              </div>
            )}
            <div className="flex space-x-4">
              <img
                src={user.avatar}
                alt={user.username}
                className="w-10 h-10 rounded-full"
              />
              <div className="flex-1">
                <textarea
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  placeholder={replyTo ? `回复 @${replyTo.user?.username}...` : '写下你的评论...'}
                  className="w-full px-4 py-3 rounded-lg input resize-none"
                  rows={3}
                />
                <div className="flex justify-end mt-2">
                  <button
                    type="submit"
                    disabled={submitting || !commentContent.trim()}
                    className="flex items-center space-x-2 px-6 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? '发送中...' : '发送'}</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="mb-8 p-4 bg-[var(--color-border)] rounded-xl text-center">
            <p className="text-[var(--color-text-secondary)]">
              请 <Link to="/login" className="text-red-500 hover:text-red-600">登录</Link> 后参与评论
            </p>
          </div>
        )}

        {/* Comments List */}
        <div className="space-y-6">
          {comments.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[var(--color-text-secondary)]">暂无评论，来发表第一条评论吧！</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="space-y-4">
                {/* Main Comment */}
                <div className="flex space-x-4">
                  <img
                    src={comment.user?.avatar}
                    alt={comment.user?.username}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-[var(--color-text)]">
                          {comment.user?.username}
                        </span>
                        <span className="text-sm text-[var(--color-text-secondary)] ml-2">
                          {formatRelativeTime(comment.created_at)}
                        </span>
                      </div>
                      {user && (
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setReplyTo(comment)}
                            className="text-sm text-[var(--color-text-secondary)] hover:text-red-500"
                          >
                            回复
                          </button>
                          {user.id === comment.user?.id && (
                            <button
                              onClick={() => handleDeleteComment(comment.id)}
                              className="text-sm text-red-500 hover:text-red-600"
                            >
                              删除
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    <p className="mt-2 text-[var(--color-text)]">{comment.content}</p>
                  </div>
                </div>

                {/* Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="ml-14 space-y-4">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex space-x-4">
                        <img
                          src={reply.user?.avatar}
                          alt={reply.user?.username}
                          className="w-8 h-8 rounded-full"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="font-medium text-[var(--color-text)] text-sm">
                                {reply.user?.username}
                              </span>
                              <span className="text-xs text-[var(--color-text-secondary)] ml-2">
                                {formatRelativeTime(reply.created_at)}
                              </span>
                            </div>
                            {user && user.id === reply.user?.id && (
                              <button
                                onClick={() => handleDeleteComment(reply.id)}
                                className="text-xs text-red-500 hover:text-red-600"
                              >
                                删除
                              </button>
                            )}
                          </div>
                          <p className="mt-1 text-[var(--color-text)] text-sm">{reply.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
