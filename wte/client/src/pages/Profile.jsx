import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useLocale } from '../contexts/LocaleContext'
import { getAvatarList, updateProfile, updatePassword, updateAvatar } from '../api/auth'
import { Sun, Moon, User, Lock, Camera, Save, X } from 'lucide-react'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const { t } = useLocale()

  const [activeTab, setActiveTab] = useState('profile')
  const [avatars, setAvatars] = useState([])
  const [showAvatarModal, setShowAvatarModal] = useState(false)

  // Profile form
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [updating, setUpdating] = useState(false)

  // Password form
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) {
      setUsername(user.username || '')
      setBio(user.bio || '')
    }
  }, [user])

  useEffect(() => {
    fetchAvatars()
  }, [])

  const fetchAvatars = async () => {
    try {
      const res = await getAvatarList()
      setAvatars(res.data.avatars || [])
    } catch (error) {
      console.error('Failed to fetch avatars:', error)
    }
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    setUpdating(true)
    setError('')
    setMessage('')

    try {
      const res = await updateProfile({ username, bio })
      updateUser(res.data.user)
      setMessage(t('updateSuccess'))
    } catch (err) {
      setError(err.response?.data?.error || t('updateFailed'))
    } finally {
      setUpdating(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setError(t('passwordMismatch'))
      return
    }

    setChangingPassword(true)
    setError('')
    setMessage('')

    try {
      await updatePassword({ old_password: oldPassword, new_password: newPassword })
      setMessage(t('passwordSuccess'))
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err.response?.data?.error || t('updateFailed'))
    } finally {
      setChangingPassword(false)
    }
  }

  const handleSelectAvatar = async (avatarUrl) => {
    try {
      const res = await updateAvatar({ avatar: avatarUrl })
      updateUser({ avatar: res.data.avatar })
      setShowAvatarModal(false)
      setMessage(t('avatarUpdateSuccess'))
    } catch (error) {
      setError(t('avatarUpdateFailed'))
    }
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <p className="text-[var(--color-text-secondary)]">{t('pleaseLogin')}</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-[var(--color-text)] mb-8">{t('profileTitle')}</h1>

      {(message || error) && (
        <div className={`mb-6 p-4 rounded-lg ${message ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
          {message || error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="space-y-4">
          {/* Avatar */}
          <div className="card rounded-2xl p-6 text-center">
            <div className="relative inline-block">
              <img
                src={user.avatar}
                alt={user.username}
                className="w-24 h-24 rounded-full mx-auto mb-4"
              />
              <button
                onClick={() => setShowAvatarModal(true)}
                className="absolute bottom-4 right-0 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <h3 className="font-semibold text-[var(--color-text)]">{user.username}</h3>
            <p className="text-sm text-[var(--color-text-secondary)]">{user.email}</p>
          </div>

          {/* Menu */}
          <div className="card rounded-2xl overflow-hidden">
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors ${
                activeTab === 'profile' ? 'bg-red-50 text-red-500' : 'text-[var(--color-text)] hover:bg-[var(--color-border)]'
              }`}
            >
              <User className="w-5 h-5" />
              <span>{t('profileInfo')}</span>
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors ${
                activeTab === 'password' ? 'bg-red-50 text-red-500' : 'text-[var(--color-text)] hover:bg-[var(--color-border)]'
              }`}
            >
              <Lock className="w-5 h-5" />
              <span>{t('changePassword')}</span>
            </button>
            <button
              onClick={toggleTheme}
              className="w-full flex items-center space-x-3 px-4 py-3 text-left text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              <span>{isDark ? t('lightMode') : t('darkMode')}</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="md:col-span-3">
          {activeTab === 'profile' && (
            <div className="card rounded-2xl p-8">
              <h2 className="text-xl font-bold text-[var(--color-text)] mb-6">{t('profileInfo')}</h2>
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                    {t('username')}
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                    {t('bio')}
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder={t('bioPlaceholder')}
                    className="w-full px-4 py-3 rounded-lg input resize-none"
                    rows={4}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                    {t('email')}
                  </label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full px-4 py-3 rounded-lg input bg-[var(--color-border)] cursor-not-allowed"
                  />
                  <p className="text-xs text-[var(--color-text-secondary)] mt-1">{t('emailNotEditable')}</p>
                </div>
                <button
                  type="submit"
                  disabled={updating}
                  className="flex items-center space-x-2 px-6 py-3 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{updating ? t('saving') : t('save')}</span>
                </button>
              </form>
            </div>
          )}

          {activeTab === 'password' && (
            <div className="card rounded-2xl p-8">
              <h2 className="text-xl font-bold text-[var(--color-text)] mb-6">{t('changePassword')}</h2>
              <form onSubmit={handleChangePassword} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                    {t('currentPassword')}
                  </label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                    {t('newPassword')}
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                    {t('confirmNewPassword')}
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg input"
                  />
                </div>
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="flex items-center space-x-2 px-6 py-3 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
                >
                  <Lock className="w-4 h-4" />
                  <span>{changingPassword ? t('changing') : t('changePasswordBtn')}</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Avatar Selection Modal */}
      {showAvatarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="card rounded-2xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[var(--color-text)]">{t('selectAvatar')}</h2>
              <button
                onClick={() => setShowAvatarModal(false)}
                className="p-2 rounded-lg hover:bg-[var(--color-border)] transition-colors"
              >
                <X className="w-5 h-5 text-[var(--color-text-secondary)]" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {avatars.map((avatar) => (
                <button
                  key={avatar.id}
                  onClick={() => handleSelectAvatar(avatar.url)}
                  className="p-2 rounded-xl hover:bg-[var(--color-border)] transition-colors"
                >
                  <img
                    src={avatar.url}
                    alt={avatar.name}
                    className="w-full aspect-square rounded-full"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
