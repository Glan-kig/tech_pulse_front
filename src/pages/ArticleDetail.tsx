import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';
import { useArticleDetail } from '../hooks/useArticles';
import { useComments } from '../hooks/useComments';

interface ArticleDetailProps {
  articleId: number;
  user: { username: string; is_staff?: boolean } | null;
}

export const ArticleDetail: React.FC<ArticleDetailProps> = ({ articleId, user }) => {
  const { article, loading: loadingArticle, error: articleError, toggleFavorite } = useArticleDetail(articleId);
  const { comments, addComment, removeComment, likeComment } = useComments(articleId);

  const [commentText, setCommentText] = useState('');

  const navigate = useNavigate();
  
  // État pour la pagination des sources
  const [sourcesPage, setSourcesPage] = useState(1);
  const SOURCES_PER_PAGE = 3; // Nombre de sources affichées par page

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      await addComment({ article: articleId, content: commentText });
      setCommentText('');
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loadingArticle) {
    return (
      <div className="min-h-[60vh] flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-cyan-500 border-t-transparent"></div>
      </div>
    );
  }

  if (articleError || !article) {
    return (
      <div className="w-full max-w-4xl mx-auto py-12 px-4">
        <div className="bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-xl p-4 text-sm font-medium">
          {articleError || 'Article non trouvé.'}
        </div>
      </div>
    );
  }

  // Calculs de la pagination pour les sources
  const totalSources = article.sources ? article.sources.length : 0;
  const totalPages = Math.ceil(totalSources / SOURCES_PER_PAGE);
  const indexOfLastSource = sourcesPage * SOURCES_PER_PAGE;
  const indexOfFirstSource = indexOfLastSource - SOURCES_PER_PAGE;
  const currentSources = article.sources
    ? article.sources.slice(indexOfFirstSource, indexOfLastSource)
    : [];

  return (
    <main className="w-full min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4 sm:px-6 lg:px-12 transition-colors duration-300">
      <div className="w-full max-w-4xl mx-auto space-y-10">

        {/* Bouton Retour */}
        <div>
            <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 transition-colors cursor-pointer"
            >
                <i className="bi bi-arrow-left"></i> &lt;_ RETOUR_AU_HUB
            </button>
        </div>

        {/* En-tête Article */}
        <article className="space-y-6">
          <div className="space-y-4">
            
            {/* Ligne Catégorie & Bouton Favori */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              {article.category ? (
                <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                  {article.category.name}
                </span>
              ) : <div />}

              {/* Bouton Favori Sublimé */}
              {user && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    toggleFavorite();
                  }}
                  className={`group relative inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-300 active:scale-95 cursor-pointer border ${
                    article.is_favorited
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 shadow-lg shadow-emerald-500/10'
                      : 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-cyan-500/50 hover:text-cyan-500 shadow-sm hover:shadow-cyan-500/10'
                  }`}
                  title={article.is_favorited ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                >
                  <i
                    className={`bi ${
                      article.is_favorited
                        ? 'bi-bookmark-fill text-emerald-500 scale-110'
                        : 'bi-bookmark text-slate-400 group-hover:text-cyan-500 group-hover:scale-110'
                    } text-sm transition-transform duration-200`}
                  ></i>
                  <span className="tracking-wide">
                    {article.is_favorited ? 'Enregistré' : 'Favoris'}
                  </span>
                </button>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-slate-100">
              {article.title}
            </h1>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-4">
              <span className="flex items-center gap-1.5">
                <i className="bi bi-calendar3 text-cyan-500"></i>
                {new Date(article.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* 1. Image Principale */}
          {article.image_url && (
            <div className="relative w-full h-64 sm:h-96 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 shadow-sm">
              <img
                src={article.image_url}
                className="w-full h-full object-cover"
                alt={article.title}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.onerror = null;
                  target.src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><rect width="100%" height="100%" fill="%230f172a"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="bold" fill="%2322d3ee">TechPulse</text></svg>`;
                }}
              />
            </div>
          )}

          {/* 2. Résumé Synthétique (IA) */}
          {article.ai_summary ? (
            <section className="bg-white dark:bg-slate-900/90 border border-cyan-500/30 dark:border-cyan-500/20 rounded-2xl p-6 shadow-sm dark:shadow-xl relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none"></div>
              <div className="flex items-center gap-2.5 mb-4">
                <span className="bg-cyan-500 text-slate-950 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 uppercase tracking-wider">
                  <i className="bi bi-robot"></i> IA
                </span>
                <h5 className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                  Résumé Synthétique
                </h5>
              </div>

              <div className="text-slate-700 dark:text-slate-200 text-sm sm:text-base leading-relaxed space-y-3 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>p]:mb-2 [&>h3]:text-lg [&>h3]:font-bold [&>h3]:text-cyan-600 dark:[&>h3]:text-cyan-400 [&>strong]:text-slate-900 dark:[&>strong]:text-slate-100">
                <ReactMarkdown>{article.ai_summary}</ReactMarkdown>
              </div>
            </section>
          ) : (
            <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Aucun résumé disponible pour cet article.
              </p>
            </div>
          )}

          {/* 3. Sources Référencées avec Pagination */}
          {article.sources && article.sources.length > 0 && (
            <div className="bg-slate-100/80 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h6 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <i className="bi bi-link-45deg text-cyan-500 text-lg"></i>
                  Sources de l'information ({totalSources})
                </h6>
                {totalPages > 1 && (
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Page {sourcesPage} / {totalPages}
                  </span>
                )}
              </div>

              {/* Liste des sources paginées */}
              <ul className="space-y-2">
                {currentSources.map((src) => (
                  <li key={src.id} className="border-b border-slate-200/60 dark:border-slate-800/60 pb-2 last:border-0 last:pb-0">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-600 dark:text-cyan-400 hover:underline text-sm font-medium inline-flex items-center gap-1.5"
                    >
                      <i className="bi bi-box-arrow-up-right text-xs"></i>
                      {src.site_name}
                    </a>
                  </li>
                ))}
              </ul>

              {/* Boutons de navigation pour la pagination */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    onClick={() => setSourcesPage((prev) => Math.max(prev - 1, 1))}
                    disabled={sourcesPage === 1}
                    className="px-3 py-1 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                  >
                    <i className="bi bi-chevron-left"></i> Précédent
                  </button>

                  <div className="flex gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        onClick={() => setSourcesPage(pageNum)}
                        className={`w-6 h-6 text-xs font-bold rounded-md flex items-center justify-center transition-colors ${
                          sourcesPage === pageNum
                            ? 'bg-cyan-500 text-slate-950'
                            : 'hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setSourcesPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={sourcesPage === totalPages}
                    className="px-3 py-1 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                  >
                    Suivant <i className="bi bi-chevron-right"></i>
                  </button>
                </div>
              )}
            </div>
          )}
        </article>

        {/* 4. Section Commentaires & Discussion */}
        <section className="border-t border-slate-200 dark:border-slate-800 pt-10 space-y-6">
          <div className="flex items-center gap-3">
            <h3 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <i className="bi bi-chat-left-text text-cyan-500"></i> Discussion ({comments.length})
            </h3>
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800"></div>
          </div>

          {/* Formulaire pour laisser un commentaire */}
          {user ? (
            <form onSubmit={handleCommentSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <textarea
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-sm transition-colors resize-none"
                rows={3}
                placeholder="Participez à la discussion..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              ></textarea>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-cyan-500/20 uppercase tracking-wider text-xs sm:text-sm transition-all duration-200"
                >
                  Publier l'analyse
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 text-center">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Connectez-vous pour participer à la discussion.
              </p>
            </div>
          )}

          {/* Liste des commentaires */}
          <div className="space-y-4 pt-2">
            {comments.map((c) => (
              <div
                key={c.id}
                className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 border-l-4 border-l-cyan-500 space-y-3 shadow-sm"
              >
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                      <i className="bi bi-person-circle text-cyan-500"></i>
                      {c.author}
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">
                      {new Date(c.created_at).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => likeComment(c.id)}
                      className={`px-3 py-1 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                        c.is_liked
                          ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
                          : 'border-slate-200 dark:border-slate-800 hover:border-cyan-500/40 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <i className={`bi ${c.is_liked ? 'bi-hand-thumbs-up-fill text-cyan-500' : 'bi-hand-thumbs-up'}`}></i>
                      <span>{c.likes_count}</span>
                    </button>

                    {user && (user.username === c.author || user.is_staff) && (
                      <button
                        onClick={() => removeComment(c.id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors text-xs"
                        title="Supprimer"
                      >
                        <i className="bi bi-trash3-fill"></i>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                  {c.content}
                </p>
              </div>
            ))}
          </div>
        </section>

      </div>
    </main>
  );
};