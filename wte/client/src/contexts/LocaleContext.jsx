import { createContext, useContext, useState, useEffect } from 'react'

const LocaleContext = createContext(null)

const translations = {
  zh: {
    // 导航
    community: 'WTE社区',
    home: '首页',
    search: '搜索',
    searchPlaceholder: '搜索话题、帖子...',
    login: '登录',
    register: '注册',
    profile: '个人中心',
    logout: '退出登录',
    switchLang: '切换到英文',
    // 首页
    hot: '热点',
    latest: '最新',
    searchResult: '搜索结果',
    foundTopics: '找到 {count} 个话题',
    foundPosts: '找到 {count} 个帖子',
    noResults: '没有找到相关内容',
    hotTopics: '热门话题',
    latestPosts: '最新帖子',
    createTopic: '创建话题',
    deleteTopic: '删除话题',
    deleteTopicConfirm: '确定要删除这个话题吗？此操作不可恢复。',
    deleteTopicFailed: '删除话题失败',
    noTopics: '暂无话题',
    noPosts: '暂无帖子',
    author: '作者',
    replies: '回复',
    views: '浏览',
    // 帖子
    createPost: '发布帖子',
    postTitle: '标题',
    postTitlePlaceholder: '请输入帖子标题',
    postContent: '内容',
    postContentPlaceholder: '在这里输入内容，支持 Markdown 语法',
    submit: '提交',
    cancel: '取消',
    publish: '发布',
    publishing: '发布中...',
    comment: '评论',
    writeComment: '写下你的评论...',
    edit: '编辑',
    preview: '预览',
    noContentToPreview: '没有内容可预览',
    markdownSupport: '支持 Markdown 格式：',
    bold: '粗体',
    italic: '斜体',
    code: '代码',
    link: '链接',
    backToTopic: '返回话题',
    // 用户
    username: '用户名',
    password: '密码',
    email: '邮箱',
    confirmPassword: '确认密码',
    myPosts: '我的帖子',
    myComments: '我的评论',
    joinedAt: '加入时间',
    // 个人中心
    profileTitle: '个人中心',
    pleaseLogin: '请先登录',
    profileInfo: '个人资料',
    changePassword: '修改密码',
    bio: '个人简介',
    bioPlaceholder: '介绍一下你自己...',
    emailNotEditable: '邮箱暂不支持修改',
    save: '保存修改',
    saving: '保存中...',
    currentPassword: '当前密码',
    newPassword: '新密码',
    confirmNewPassword: '确认新密码',
    changePasswordBtn: '修改密码',
    changing: '修改中...',
    selectAvatar: '选择头像',
    lightMode: '浅色模式',
    darkMode: '深色模式',
    updateSuccess: '资料更新成功',
    passwordSuccess: '密码修改成功',
    updateFailed: '更新失败',
    passwordMismatch: '两次输入的新密码不一致',
    avatarUpdateSuccess: '头像更新成功',
    avatarUpdateFailed: '头像更新失败',
  },
  en: {
    // Nav
    community: 'WTE Community',
    home: 'Home',
    search: 'Search',
    searchPlaceholder: 'Search topics, posts...',
    login: 'Login',
    register: 'Register',
    profile: 'Profile',
    logout: 'Logout',
    switchLang: 'Switch to Chinese',
    // Home
    hot: 'Hot',
    latest: 'Latest',
    searchResult: 'Search Results',
    foundTopics: 'Found {count} topics',
    foundPosts: 'Found {count} posts',
    noResults: 'No results found',
    hotTopics: 'Hot Topics',
    latestPosts: 'Latest Posts',
    createTopic: 'Create Topic',
    deleteTopic: 'Delete Topic',
    deleteTopicConfirm: 'Are you sure you want to delete this topic? This action cannot be undone.',
    deleteTopicFailed: 'Failed to delete topic',
    noTopics: 'No topics yet',
    noPosts: 'No posts yet',
    author: 'Author',
    replies: 'Replies',
    views: 'Views',
    // Post
    createPost: 'Create Post',
    postTitle: 'Title',
    postTitlePlaceholder: 'Enter post title',
    postContent: 'Content',
    postContentPlaceholder: 'Enter content here, Markdown supported',
    submit: 'Submit',
    cancel: 'Cancel',
    publish: 'Publish',
    publishing: 'Publishing...',
    comment: 'Comment',
    writeComment: 'Write your comment...',
    edit: 'Edit',
    preview: 'Preview',
    noContentToPreview: 'No content to preview',
    markdownSupport: 'Supports Markdown:',
    bold: 'bold',
    italic: 'italic',
    code: 'code',
    link: 'link',
    backToTopic: 'Back to Topic',
    // User
    username: 'Username',
    password: 'Password',
    email: 'Email',
    confirmPassword: 'Confirm Password',
    myPosts: 'My Posts',
    myComments: 'My Comments',
    joinedAt: 'Joined',
    // Profile
    profileTitle: 'Profile',
    pleaseLogin: 'Please login first',
    profileInfo: 'Profile Info',
    changePassword: 'Change Password',
    bio: 'Bio',
    bioPlaceholder: 'Introduce yourself...',
    emailNotEditable: 'Email cannot be changed',
    save: 'Save Changes',
    saving: 'Saving...',
    currentPassword: 'Current Password',
    newPassword: 'New Password',
    confirmNewPassword: 'Confirm New Password',
    changePasswordBtn: 'Change Password',
    changing: 'Changing...',
    selectAvatar: 'Select Avatar',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    updateSuccess: 'Profile updated successfully',
    passwordSuccess: 'Password changed successfully',
    updateFailed: 'Update failed',
    passwordMismatch: 'New passwords do not match',
    avatarUpdateSuccess: 'Avatar updated successfully',
    avatarUpdateFailed: 'Failed to update avatar',
  }
}

export const LocaleProvider = ({ children }) => {
  const [locale, setLocale] = useState(() => {
    const saved = localStorage.getItem('locale')
    return saved || 'zh'
  })

  useEffect(() => {
    localStorage.setItem('locale', locale)
  }, [locale])

  const toggleLocale = () => {
    setLocale(prev => prev === 'zh' ? 'en' : 'zh')
  }

  const t = (key) => {
    return translations[locale][key] || key
  }

  return (
    <LocaleContext.Provider value={{ locale, toggleLocale, t }}>
      {children}
    </LocaleContext.Provider>
  )
}

export const useLocale = () => {
  const context = useContext(LocaleContext)
  if (!context) {
    throw new Error('useLocale must be used within LocaleProvider')
  }
  return context
}
