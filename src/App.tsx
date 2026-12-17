import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useParams } from 'react-router-dom';
import { useTheme } from './useTheme';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { FavoritesPage } from './pages/FavoritesPage';
import { ArticleDetail } from './pages/ArticleDetail';
import { ProfilePage } from './pages/ProfilePage';
import { jwtDecode } from 'jwt-decode';
import { getUserProfile } from './services/api';
import './App.css';

// Composant wrapper pour extraire l'ID de l'URL
const ArticleDetailWrapper: React.FC<{ user: any }> = ({ user }) => {
  const { id } = useParams<{ id: string }>();
  return id ? <ArticleDetail articleId={Number(id)} user={user} /> : null;
};

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  // État utilisateur fictif ou récupéré du LocalStorage / Auth Context
  const [user, setUser] = useState<{ username: string; is_staff?: boolean } | null>(null);

  const handleAuthToken = (token: string) => {
    try {
      const decoded = jwtDecode<{ username?: string; is_staff?: boolean }>(token);
      const isStaff = decoded.is_staff || false;

      if (decoded.username) {
        setUser({ username: decoded.username, is_staff: isStaff });
      } else {
        getUserProfile()
          .then((profile) => setUser({ username: profile.username, is_staff: isStaff }))
          .catch((error) => {
            console.error('Impossible de charger le profil utilisateur:', error);
            setUser(null);
          });
      }
    } catch (e) {
      console.error("Token invalide", e);
      setUser(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    window.location.href = '/';
  };

  // Récupérer la session au chargement initial de l'application
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      handleAuthToken(token);
    }
  }, []);

  return (
    <Router>
      <div className="w-full min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <Navbar 
          theme={theme} 
          onToggleTheme={toggleTheme} 
          user={user} 
          onLogout={handleLogout} 
          onAuthSuccess={handleAuthToken}
        />
        
        <main>
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route path="/article/:id" element={<ArticleDetailWrapper user={user} />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;