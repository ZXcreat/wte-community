/**
 * 格式化时间为相对时间
 * 1天内显示：几秒前、39分钟前、12小时3分钟前
 * 超过1天显示：具体日期
 */
export function formatRelativeTime(dateString) {
  if (!dateString) return ''

  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffSeconds = Math.floor(diffMs / 1000)
  const diffMinutes = Math.floor(diffSeconds / 60)
  const diffHours = Math.floor(diffMinutes / 60)
  const diffDays = Math.floor(diffHours / 24)

  // 1天内显示相对时间
  if (diffDays < 1) {
    if (diffSeconds < 60) {
      return '几秒前'
    } else if (diffMinutes < 60) {
      return `${diffMinutes}分钟前`
    } else {
      const hours = diffHours
      const minutes = diffMinutes % 60
      if (minutes > 0) {
        return `${hours}小时${minutes}分钟前`
      }
      return `${hours}小时前`
    }
  }

  // 超过1天显示具体日期
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

/**
 * 格式化时间为简单日期格式
 */
export function formatDate(dateString) {
  if (!dateString) return ''

  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

/**
 * 格式化时间为完整日期时间格式
 */
export function formatDateTime(dateString) {
  if (!dateString) return ''

  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}
