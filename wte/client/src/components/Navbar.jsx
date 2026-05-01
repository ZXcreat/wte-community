import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Search, Sun, Moon, User, LogOut, Plus, Languages } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useLocale } from '../contexts/LocaleContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const { locale, toggleLocale, t } = useLocale()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery)}`)
    }
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Nav */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center overflow-hidden">
                <span className="text-white font-bold text-xs tracking-tight">WTE</span>
              </div>
              <span className="text-lg font-bold text-[var(--color-text)]">{t('community')}</span>
            </div>
            <Link
              to="/"
              className="text-sm font-medium text-[var(--color-text)] hover:text-red-500 transition-colors"
            >
              {t('home')}
            </Link>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md mx-8">
            <div className="relative flex items-center">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-secondary)]" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-20 py-2 rounded-lg input text-sm"
              />
              <button
                type="submit"
                className="absolute right-1 px-3 py-1 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors"
              >
                {t('search')}
              </button>
            </div>
          </form>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleLocale}
              className="p-2 rounded-lg hover:bg-[var(--color-border)] transition-colors"
              title={t('switchLang')}
            >
              <Languages className="w-5 h-5 text-[var(--color-text)]" />
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-[var(--color-border)] transition-colors"
            >
              {isDark ? (
                <Sun className="w-5 h-5 text-[var(--color-text)]" />
              ) : (
                <Moon className="w-5 h-5 text-[var(--color-text)]" />
              )}
            </button>

            {user ? (
              <>
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-[var(--color-border)] transition-colors"
                  >
                    <img
                      src={user.avatar}
                      alt={user.username}
                      className="w-8 h-8 rounded-full"
                    />
                  </button>

                  {showDropdown && (
                    <div className="absolute right-0 mt-2 w-48 card rounded-lg shadow-lg py-1">
                      <div className="px-4 py-2 border-b border-[var(--color-border)]">
                        <p className="font-medium text-[var(--color-text)]">{user.username}</p>
                        <p className="text-sm text-[var(--color-text-secondary)]">{user.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-border)]"
                        onClick={() => setShowDropdown(false)}
                      >
                        <User className="w-4 h-4 mr-2" />
                        {t('profile')}
                      </Link>
                      <button
                        onClick={() => {
                          logout()
                          setShowDropdown(false)
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-500 hover:bg-[var(--color-border)]"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        {t('logout')}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-[var(--color-text)] hover:text-red-500 transition-colors"
                >
                  {t('login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
                >
                  {t('register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
