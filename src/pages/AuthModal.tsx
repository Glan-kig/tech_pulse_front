import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { GoogleLogin } from '@react-oauth/google';
import { loginUser, registerUser, loginWithGoogle } from '../services/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (userToken: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthSuccess }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({ username: '', email: '', password: '', password2: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLoginMode) {
        const data = await loginUser({ username: formData.username, password: formData.password });
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('refresh_token', data.refresh);
        onAuthSuccess(data.access);
        onClose();
      } else {
        if (formData.password !== formData.password2) {
          throw new Error('Les mots de passe ne correspondent pas.');
        }
        await registerUser({
          username: formData.username,
          email: formData.email,
          password1: formData.password,
          password2: formData.password2,
        });
        // Basculer sur la connexion après inscription réussie
        setIsLoginMode(true);
        setError('Compte créé avec succès ! Connectez-vous.');
      }
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
        setLoading(true);
        setError(null);
        // credentialResponse.credential contient le JWT ID Token
        const res = await loginWithGoogle(
        credentialResponse.credential,
        credentialResponse.access_token
        );
        
        const token = res.access_token || res.access || res.key;
        localStorage.setItem('access_token', token);
        
        if (res.refresh_token || res.refresh) {
        localStorage.setItem('refresh_token', res.refresh_token || res.refresh);
        }
        
        onAuthSuccess(token);
        onClose();
    } catch (err: any) {
        setError('Erreur d\'authentification Google.');
    } finally {
        setLoading(false);
    }
   };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
        {/* Bouton Fermer */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <i className="bi bi-x-lg"></i>
        </button>

        {/* En-tête */}
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isLoginMode ? 'Connexion à TechPulse' : 'Créer un compte'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isLoginMode ? 'Accédez à vos articles et favoris' : 'Rejoignez la communauté TechPulse'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 rounded-xl text-xs">
            {error}
          </div>
        )}

        {/* Bouton Google OAuth */}
        <div className="flex justify-center my-4">
            <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Échec de la connexion Google')}
                theme="filled_blue"
                shape="circle"
            />
        </div>

        <div className="relative flex py-2 items-center my-2">
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
          <span className="flex-shrink mx-4 text-[10px] font-mono text-slate-400 uppercase tracking-widest">
            ou avec identifiants
          </span>
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Nom d'utilisateur
            </label>
            <input
              type="text"
              name="username"
              required
              value={formData.username}
              onChange={handleChange}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {!isLoginMode && (
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Mot de passe
            </label>
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {!isLoginMode && (
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                Confirmer le mot de passe
              </label>
              <input
                type="password"
                name="password2"
                required
                value={formData.password2}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            {loading ? 'Chargement...' : isLoginMode ? 'Se connecter' : 'S\'inscrire'}
          </button>
        </form>

        {/* Basculer entre Connexion et Inscription */}
        <div className="text-center mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={() => { setIsLoginMode(!isLoginMode); setError(null); }}
            className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline font-medium"
          >
            {isLoginMode ? "Pas encore de compte ? S'inscrire" : "Déjà un compte ? Se connecter"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};