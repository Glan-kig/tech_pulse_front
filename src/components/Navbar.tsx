import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthModal } from '../pages/AuthModal';

interface User {
  username: string;
  is_staff?: boolean;
}

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  user: User | null;
  onLogout?: () => void;
  onAuthSuccess?: (token: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ theme, onToggleTheme, user, onLogout, onAuthSuccess }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    setIsAuthenticated(!!token);
  }, []);

  const handleLogout = () => {
    // 1. Supprimer les tokens
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');

    // 2. Mettre à jour l'état de la Navbar immédiatement
    setIsAuthenticated(false);

    // 3. Exécuter le callback du composant parent (App.tsx)
    if (onLogout) {
      onLogout();
    }
  };

  const isLinkActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/80 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <nav className="w-full px-4 sm:px-6 lg:px-12 py-3.5 flex items-center justify-between">
        
        {/* Brand Logo & Liens principaux */}
        <div className="flex items-center gap-8">
          <Link to="/" className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
            <span className="text-cyan-500">Tech</span>Pulse
          </Link>

          {/* Favoris masqué si déconnecté */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/favorites"
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  isLinkActive('/favorites')
                    ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-600 dark:text-slate-300 hover:text-cyan-500 dark:hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <i className={`bi ${isLinkActive('/favorites') ? 'bi-bookmark-star-fill text-cyan-500' : 'bi-bookmark-star'} text-sm`}></i>
                <span>Favoris</span>
              </Link>
            </div>
          )}
        </div>

        {/* Actions Desktop & Toggle Mobile */}
        <div className="flex items-center gap-3">
          {/* Bouton Toggle Thème */}
          <button
            onClick={onToggleTheme}
            title="Changer de mode"
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-cyan-400 border border-slate-200 dark:border-slate-800 transition-all duration-200 cursor-pointer"
          >
            <i className={`bi ${theme === 'light' ? 'bi-sun-fill text-amber-500' : 'bi-moon-stars-fill text-cyan-400'} text-lg`}></i>
          </button>

          {/* Zone Utilisateur / Se Connecter Desktop */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/profile"
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isLinkActive('/profile')
                      ? 'bg-cyan-500/10 text-cyan-500 border border-cyan-500/30'
                      : 'text-slate-600 dark:text-slate-400 hover:text-cyan-500 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <i className="bi bi-person-circle text-cyan-500 text-base"></i>
                  <span>{user?.username || 'Mon Profil'}</span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-rose-500 border border-rose-500/30 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer"
                >
                  Déconnexion
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl shadow-md shadow-cyan-500/20 transition-all cursor-pointer"
              >
                Se Connecter
              </button>
            )}
          </div>

          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
            onAuthSuccess={(token) => {
              setIsAuthenticated(true);
              onAuthSuccess?.(token);
            }}
          />

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
          >
            <i className={`bi ${isMobileMenuOpen ? 'bi-x-lg' : 'bi-list'} text-2xl`}></i>
          </button>
        </div>
      </nav>

      {/* Menu Mobile */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-4 space-y-3 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md">
          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 text-sm font-semibold py-2 px-3 rounded-xl transition-colors ${
                  isLinkActive('/profile')
                    ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <i className="bi bi-person-circle text-cyan-500"></i>
                Mon Profil ({user?.username})
              </Link>

              <Link 
                to="/favorites" 
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 text-sm font-semibold py-2 px-3 rounded-xl transition-colors ${
                  isLinkActive('/favorites')
                    ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <i className="bi bi-bookmark-star-fill text-cyan-500"></i> Favoris
              </Link>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left text-sm font-semibold text-rose-500 py-2 px-3 rounded-xl hover:bg-rose-500/10 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <i className="bi bi-power"></i> Se déconnecter
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsAuthOpen(true);
                }}
                className="w-full text-center text-sm font-bold bg-cyan-500 text-slate-950 py-2.5 rounded-xl shadow-md shadow-cyan-500/20"
              >
                Se Connecter
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};