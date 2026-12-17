import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFavorites } from '../hooks/useFavorites';

export const FavoritesPage: React.FC = () => {
  const { favorites, loading, error, removeFavorite } = useFavorites();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-cyan-500 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-5xl mx-auto py-12 px-4">
        <div className="bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-xl p-4 text-sm font-medium">
          {error}
        </div>
      </div>
    );
  }

  return (
    <main className="w-full min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4 sm:px-6 lg:px-12 transition-colors duration-300">
      <div className="w-full max-w-6xl mx-auto space-y-8">
        
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 mb-2 cursor-pointer transition-colors"
            >
              <i className="bi bi-arrow-left"></i> &lt;_ RETOUR
            </button>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-3">
              <i className="bi bi-bookmark-star-fill text-emerald-500"></i>
              Mes Articles Favoris
            </h1>
          </div>
          <span className="text-xs font-mono px-3 py-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 font-semibold self-start sm:self-auto border border-slate-300/50 dark:border-slate-700/50">
            {favorites.length} article{favorites.length > 1 ? 's' : ''} enregistré{favorites.length > 1 ? 's' : ''}
          </span>
        </div>

        {/* État Vide */}
        {/* S'assurer que Array.isArray(favorites) est vrai avant de mapper */}
        {Array.isArray(favorites) && favorites.length === 0 ? (
          <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center text-slate-400 text-2xl">
              <i className="bi bi-bookmark-dash"></i>
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
              Aucun favori pour le moment
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">
              Parcourez le flux d'actualités et enregistrez vos lectures préférées pour les retrouver facilement ici.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold uppercase tracking-wider shadow-lg shadow-cyan-500/20 transition-all"
            >
              Explorer les articles
            </Link>
          </div>
        ) : (
          /* Grille d'articles favoris */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.isArray(favorites) && favorites.map((fav) => {
              const { article } = fav;
              return (
                <article
                  key={fav.id}
                  className="group relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/40 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Image / Visuel */}
                    <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      {article.image_url ? (
                        <img
                          src={article.image_url}
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.onerror = null;
                            target.src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><rect width="100%" height="100%" fill="%230f172a"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="bold" fill="%2322d3ee">TechPulse</text></svg>`;
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-cyan-500 font-bold font-mono">
                          TechPulse
                        </div>
                      )}

                      {/* Bouton rapide de suppression */}
                      <button
                        type="button"
                        onClick={() => removeFavorite(article.id)}
                        className="absolute z-10 top-3 right-3 w-8 h-8 rounded-full bg-slate-900/80 backdrop-blur-md text-emerald-400 hover:text-rose-400 border border-emerald-500/30 hover:border-rose-500/40 flex items-center justify-center transition-colors cursor-pointer shadow-md"
                        title="Retirer des favoris"
                      >
                        <i className="bi bi-bookmark-fill text-sm"></i>
                      </button>
                    </div>

                    {/* Contenu */}
                    <div className="p-5 space-y-3">
                      {article.category && (
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                          {article.category.name}
                        </span>
                      )}

                      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug group-hover:text-cyan-500 transition-colors">
                        <Link
                          to={`/article/${article.id}`}
                          className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-cyan-500"
                        >
                          {article.title}
                        </Link>
                      </h2>

                      {article.summary && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {article.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Pied de carte */}
                  <div className="p-5 pt-0 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60 mt-4 pt-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1 font-medium">
                      <i className="bi bi-calendar3 text-cyan-500"></i>
                      {new Date(article.created_at).toLocaleDateString()}
                    </span>

                    <Link
                      to={`/article/${article.id}`}
                      className="relative z-10 text-cyan-600 dark:text-cyan-400 font-semibold hover:underline flex items-center gap-1"
                    >
                      Lire <i className="bi bi-arrow-right"></i>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};