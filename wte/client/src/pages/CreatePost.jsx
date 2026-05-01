import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Bold, Italic, List, Link as LinkIcon, Image } from 'lucide-react'
import { createPost } from '../api/post'
import MarkdownRenderer from '../components/MarkdownRenderer'
import { useLocale } from '../contexts/LocaleContext'

export default function CreatePost() {
  const { topicId } = useParams()
  const navigate = useNavigate()
  const { t } = useLocale()

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!title.trim()) {
      setError('请输入帖子标题')
      return
    }

    if (!content.trim()) {
      setError('请输入帖子内容')
      return
    }

    setLoading(true)
    setError('')

    try {
      await createPost(topicId, { title, content })
      navigate(`/topics/${topicId}`)
    } catch (err) {
      setError(err.response?.data?.error || '发布帖子失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Link
            to={`/topics/${topicId}`}
            className="flex items-center space-x-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{t('backToTopic') || '返回话题'}</span>
          </Link>
        </div>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('createPost') || '发布新帖'}</h1>
        <div className="w-24"></div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 text-red-600 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
            {t('postTitle') || '标题'}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('postTitlePlaceholder') || '请输入帖子标题'}
            className="w-full px-4 py-3 rounded-lg input text-lg"
            maxLength={200}
          />
        </div>

        {/* Content Editor - Split View */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
            {t('postContent') || '内容'}
          </label>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left: Editor */}
            <div className="card rounded-xl overflow-hidden">
              {/* Toolbar */}
              <div className="flex items-center space-x-2 p-3 border-b border-[var(--color-border)]">
                <button
                  type="button"
                  className="p-2 rounded hover:bg-[var(--color-border)] transition-colors"
                >
                  <Bold className="w-4 h-4 text-[var(--color-text)]" />
                </button>
                <button
                  type="button"
                  className="p-2 rounded hover:bg-[var(--color-border)] transition-colors"
                >
                  <Italic className="w-4 h-4 text-[var(--color-text)]" />
                </button>
                <button
                  type="button"
                  className="p-2 rounded hover:bg-[var(--color-border)] transition-colors"
                >
                  <List className="w-4 h-4 text-[var(--color-text)]" />
                </button>
                <button
                  type="button"
                  className="p-2 rounded hover:bg-[var(--color-border)] transition-colors"
                >
                  <LinkIcon className="w-4 h-4 text-[var(--color-text)]" />
                </button>
                <button
                  type="button"
                  className="p-2 rounded hover:bg-[var(--color-border)] transition-colors"
                >
                  <Image className="w-4 h-4 text-[var(--color-text)]" />
                </button>
              </div>

              {/* Textarea */}
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t('postContentPlaceholder') || '在这里输入内容，支持 Markdown 语法'}
                className="w-full px-4 py-4 bg-transparent border-none resize-none focus:outline-none"
                style={{ minHeight: '500px' }}
              />
            </div>

            {/* Right: Live Preview */}
            <div className="card rounded-xl overflow-hidden">
              {/* Preview Header */}
              <div className="flex items-center space-x-2 p-3 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
                <span className="text-sm font-medium text-[var(--color-text-secondary)]">
                  {t('preview') || '实时预览'}
                </span>
              </div>
              {/* Preview Content */}
              <div className="p-4 bg-[var(--color-bg)] overflow-auto" style={{ minHeight: '500px', maxHeight: '500px' }}>
                {content ? (
                  <MarkdownRenderer content={content} />
                ) : (
                  <p className="text-[var(--color-text-secondary)] italic">
                    {t('noContentToPreview') || '在左侧输入 Markdown 内容，此处将实时预览'}
                  </p>
                )}
              </div>
            </div>
          </div>
          <p className="text-sm text-[var(--color-text-secondary)] mt-2">
            {t('markdownSupport') || '支持 Markdown 格式：'}
            <span className="mx-1">**{t('bold') || '粗体'}**</span>
            <span className="mx-1">*{t('italic') || '斜体'}*</span>
            <span className="mx-1">`{t('code') || '代码'}`</span>
            <span className="mx-1">[{t('link') || '链接'}](http://example.com)</span>
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4">
          <Link
            to={`/topics/${topicId}`}
            className="px-6 py-3 rounded-lg border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
          >
            {t('cancel') || '取消'}
          </Link>
          <div className="flex items-center space-x-4">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 rounded-lg btn-primary font-medium disabled:opacity-50"
            >
              {loading ? t('publishing') || '发布中...' : t('publish') || '发布'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
