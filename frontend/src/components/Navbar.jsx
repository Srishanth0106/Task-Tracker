import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ProfileModal } from './Auth/ProfileModal';
import { CheckSquare, Sun, Moon, LogOut, User, Settings } from 'lucide-react';

export const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="brand">
            <div className="brand-icon">
              <CheckSquare size={22} />
            </div>
            <span>Task Tracker</span>
          </div>

          <div className="nav-actions">
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {isAuthenticated && (
              <>
                <button
                  className="user-badge-btn"
                  onClick={() => setIsProfileOpen(true)}
                  title="Click to edit profile settings"
                >
                  <User size={15} />
                  <span>{user?.name || user?.email?.split('@')[0]}</span>
                  <Settings size={13} style={{ color: 'var(--text-muted)', marginLeft: '0.2rem' }} />
                </button>

                <button
                  className="btn btn-secondary btn-sm"
                  onClick={logout}
                  title="Logout"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {isAuthenticated && (
        <ProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
        />
      )}
    </>
  );
};
