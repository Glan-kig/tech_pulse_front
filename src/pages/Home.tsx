import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useArticles } from '../hooks/useArticles';
import { useCategories } from '../hooks/useCategories';
import { sendContact } from '../services/api';
import { ContactPayload } from '../models';

interface HomeProps {
  user: { username: string } | null;
  onOpenAuth?: () => void;
}

export const Home: React.FC<HomeProps> = ({ user, onOpenAuth }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | ''>('');

  const { categories } = useCategories();
  // Ajout de toggleFavorite déstructuré depuis useArticles
  const { articles, count, page, setPage, loading, error, refetch, toggleFavorite } = useArticles();
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ARTICLES_PER_PAGE = 6;

  const [contactForm, setContactForm] = useState<ContactPayload>({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    refetch({
      q: searchQuery.trim() || undefined,
      category: selectedCategory || undefined
    });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      refetch({
        q: value.trim() || undefined,
        category: selectedCategory || undefined
      });
    }, 300);
  };

  const handleCategoryChange = (value: string) => {
    const category = value ? Number(value) : '';
    setSelectedCategory(category);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    refetch({
      q: searchQuery.trim() || undefined,
      category: category || undefined
    });
  };

  useEffect(() => () => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
  }, []);

  const handleFavoriteClick = (e: React.MouseEvent, articleId: number) => {
    e.preventDefault();
    if (!user) {
      if (onOpenAuth) {
        onOpenAuth();
      } else {
        // Redirection classique vers une page de connexion si pas de modale
        window.location.href = '/login'; 
      }
      return;
    }
    if (typeof toggleFavorite === 'function') {
      toggleFavorite(articleId);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendContact(contactForm);
      setStatusMessage('Transmission réussie. Message acheminé avec succès.');
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatusMessage('Échec de la transmission. Veuillez réessayer.');
    }
  };

  const totalPages = Math.ceil(count / ARTICLES_PER_PAGE);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  return (
    <main className="w-full min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4 sm:px-6 lg:px-12 transition-colors duration-300">
      <div className="w-full max-w-7xl mx-auto space-y-10">

        {/* Banner Onboarding */}
        <section className="bg-white dark:bg-slate-900/80 backdrop-blur border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm dark:shadow-xl flex flex-col sm:flex-row items-start gap-5 transition-colors">
          <div className="p-3.5 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 flex-shrink-0">
            <i className="bi bi-terminal-flash text-2xl"></i>
          </div>
          <div>
            <h5 className="font-bold text-xs uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-2">
              À propos de TechPulse
            </h5>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              TechPulse est votre veille technologique automatisée. L'application agrège et synthétise les dernières innovations mondiales.
            </p>
          </div>
        </section>

        {/* Barre de Recherche et Filtrage */}
        <section className="max-w-4xl mx-auto w-full">
          <form 
            onSubmit={handleSearchSubmit} 
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 sm:p-2.5 rounded-2xl shadow-md dark:shadow-2xl flex flex-col md:flex-row items-stretch md:items-center gap-3 transition-colors"
          >
            <div className="flex-1 flex items-center px-4 py-2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800">
              <i className="bi bi-search text-cyan-500 text-lg mr-3"></i>
              <input
                type="text"
                className="w-full bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none text-sm sm:text-base"
                placeholder="Rechercher une innovation..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>

            <div className="px-4 py-2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800">
              <select
                className="bg-transparent text-slate-700 dark:text-slate-200 font-medium text-sm focus:outline-none cursor-pointer w-44"
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
              >
                <option value="" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Toutes catégories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <button 
              type="submit" 
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-3 rounded-xl shadow-lg shadow-cyan-500/20 transition-all duration-200 uppercase tracking-wider text-xs sm:text-sm"
            >
              EXPLORER
            </button>
          </form>
        </section>

        {/* Entête de Section */}
        <div className="flex items-center gap-4 pt-4">
          <h2 className="text-lg sm:text-xl font-bold tracking-wider uppercase text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
            <i className="bi bi-cpu text-cyan-500"></i> Dernières Nouvelles
          </h2>
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800"></div>
        </div>

        {/* Spinner de Chargement */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-cyan-500 border-t-transparent"></div>
          </div>
        )}

        {/* Alerte d'Erreur */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-xl p-4 text-sm">
            {error}
          </div>
        )}

        {/* Grille des Articles et Contrôles de Pagination */}
        {!loading && !error && (
          <div className="space-y-10">
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Remplacement de currentArticles par articles */}
              {articles.map((article) => (
                <article 
                  key={article.id} 
                  className="relative bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 hover:border-cyan-500/40 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md dark:shadow-lg dark:hover:shadow-cyan-500/5 transition-all duration-300 group"
                >
                  <div>
                    {article.image_url ? (
                      <div className="relative w-full h-48 overflow-hidden bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800/80">
                        <img 
                          src={article.image_url} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          alt={article.title}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.onerror = null;
                            target.src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="100%" height="100%" fill="%230f172a"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="bold" fill="%2322d3ee">TechPulse</text></svg>`;
                          }}
                        />
                      </div>
                    ) : (
                      <div className="w-full h-48 bg-slate-100 dark:bg-slate-950 flex items-center justify-center border-b border-slate-200 dark:border-slate-800/80">
                        <span className="font-mono font-bold text-cyan-500 text-lg">TechPulse</span>
                      </div>
                    )}

                    <div className="p-5 space-y-3">
                      <div className="flex justify-between items-center gap-2">
                        {article.category && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                            {article.category.name}
                          </span>
                        )}
                        <div className="flex gap-1.5 ml-auto">
                          {article.ai_summary && (
                            <span className="bg-cyan-400 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                              <i className="bi bi-robot"></i> IA
                            </span>
                          )}
                          {article.is_new && (
                            <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                              NEW
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg leading-snug group-hover:text-cyan-500 transition-colors duration-200">
                        <Link
                          to={`/article/${article.id}`}
                          className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-cyan-500"
                        >
                          {article.title}
                        </Link>
                      </h3>
                      
                      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                        {article.summary.substring(0, 110)}...
                      </p>
                    </div>
                  </div>

                    <div className="p-5 pt-0 flex justify-between items-center border-t border-slate-100 dark:border-slate-800/40 mt-4">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <i className="bi bi-calendar3 text-cyan-500"></i> 
                            {new Date(article.created_at).toLocaleDateString()}
                        </span>

                        <div className="flex items-center gap-3">
                          {/* Bouton Favoris désormais accessible à tous */}
                          <button 
                            type="button"
                            onClick={(e) => handleFavoriteClick(e, article.id)}
                            className="relative z-10 text-slate-400 hover:text-cyan-500 transition-colors cursor-pointer"
                            title={user ? "Ajouter/Retirer des favoris" : "Se connecter pour ajouter aux favoris"}
                          >
                            <i className={`bi ${article.is_favorited ? 'bi-bookmark-fill text-emerald-500' : 'bi-bookmark-plus'} text-lg`}></i>
                          </button>

                          {/* Bouton Détails */}
                          <a 
                            href={`/article/${article.id}`} 
                            className="relative z-10 border border-cyan-500/30 hover:border-cyan-500 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/10 text-xs font-bold px-3 py-1.5 rounded-full transition-all duration-200 flex items-center gap-1"
                          >
                            Détails <i className="bi bi-chevron-right text-[10px]"></i>
                          </a>
                        </div>
                    </div>
                </article>
              ))}
            </section>

            {/* Barre de Pagination */}
            {totalPages > 1 && (() => {
                // Génération intelligente des pages à afficher (avec '...')
                const getPageNumbers = () => {
                    const pages: (number | string)[] = [];
                    const delta = 1; // Nombre de pages affichées autour de la page courante

                    const left = page - delta;
                    const right = page + delta;

                    for (let i = 1; i <= totalPages; i++) {
                    if (i === 1 || i === totalPages || (i >= left && i <= right)) {
                        pages.push(i);
                    } else if (i === left - 1 || i === right + 1) {
                        pages.push('...');
                    }
                    }

                    // Élimine les doublons de '...'
                    return pages.filter((item, index, array) => array[index - 1] !== item);
                };

                return (
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-4 rounded-2xl shadow-sm dark:shadow-xl mt-10 transition-all">
                    {/* Informations de pagination */}
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 text-center md:text-left">
                        Page <span className="font-bold text-cyan-600 dark:text-cyan-400">{page}</span> sur{' '}
                        <span className="font-bold text-slate-700 dark:text-slate-200">{totalPages}</span>{' '}
                        <span className="opacity-60">({count} articles au total)</span>
                    </div>

                    {/* Boutons de navigation */}
                    <div className="flex items-center gap-1.5 flex-wrap justify-center">
                        {/* Aller au début */}
                        <button
                        onClick={() => handlePageChange(1)}
                        disabled={page === 1}
                        className="p-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Première page"
                        >
                        <i className="bi bi-chevron-double-left"></i>
                        </button>

                        {/* Page Précédente */}
                        <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 1}
                        className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 mr-1"
                        >
                        <i className="bi bi-chevron-left"></i> Précédent
                        </button>

                        {/* Liste dynamique des numéros de page */}
                        {getPageNumbers().map((pageNum, idx) =>
                        typeof pageNum === 'number' ? (
                            <button
                            key={idx}
                            onClick={() => handlePageChange(pageNum)}
                            className={`w-9 h-9 text-xs font-bold rounded-xl transition-all duration-200 flex items-center justify-center ${
                                page === pageNum
                                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/25 scale-105'
                                : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                            }`}
                            >
                            {pageNum}
                            </button>
                        ) : (
                            <span key={idx} className="px-1 text-slate-400 dark:text-slate-600 font-mono text-xs select-none">
                            ...
                            </span>
                        )
                        )}

                        {/* Page Suivante */}
                        <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page === totalPages}
                        className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 ml-1"
                        >
                        Suivant <i className="bi bi-chevron-right"></i>
                        </button>

                        {/* Aller à la fin */}
                        <button
                        onClick={() => handlePageChange(totalPages)}
                        disabled={page === totalPages}
                        className="p-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Dernière page"
                        >
                        <i className="bi bi-chevron-double-right"></i>
                        </button>
                    </div>
                    </div>
                );
            })()}
          </div>
        )}

        {/* Section Contact / Transmission Core */}
        <section className="max-w-2xl mx-auto w-full bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm dark:shadow-2xl mt-16 transition-colors">
          <div className="mb-6">
            <span className="font-mono text-cyan-600 dark:text-cyan-400 text-xs font-bold uppercase tracking-widest block mb-1">
              &gt;_ TRANSMISSION_CORE
            </span>
            <h2 className="text-xl sm:text-2xl font-bold uppercase text-slate-900 dark:text-slate-100">Contacter le Hub</h2>
          </div>

          {statusMessage && (
            <div className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 dark:text-cyan-300 rounded-xl p-4 mb-6 flex items-center gap-3 text-sm">
              <i className="bi bi-shield-check text-xl"></i>
              <span>{statusMessage}</span>
            </div>
          )}

          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
                  01. Identifiant
                </label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm transition-colors"
                  placeholder="Saisissez votre nom"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
                  02. Point de routage (Email)
                </label>
                <input
                  type="email"
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm transition-colors"
                  placeholder="votre.email@exemple.com"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
                03. Sujet
              </label>
              <input
                type="text"
                required
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm transition-colors"
                placeholder="Sujet du message..."
                value={contactForm.subject}
                onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
                04. Message
              </label>
              <textarea
                rows={4}
                required
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm transition-colors"
                placeholder="Écrivez votre message..."
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              ></textarea>
            </div>

            <div className="flex justify-end pt-2">
              <button 
                type="submit" 
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-3 rounded-xl shadow-lg shadow-cyan-500/20 uppercase tracking-wider text-xs sm:text-sm flex items-center gap-2 transition-all duration-200"
              >
                <i className="bi bi-send-fill"></i> Exécuter la transmission
              </button>
            </div>
          </form>
        </section>

      </div>
    </main>
  );
};