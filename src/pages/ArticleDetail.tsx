import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';
import type { Comment } from '../models';
import { useArticleDetail } from '../hooks/useArticles';
import { useComments } from '../hooks/useComments';

interface ArticleDetailProps {
  articleId: number;
  user: { username: string; is_staff?: boolean } | null;
}

export const ArticleDetail: React.FC<ArticleDetailProps> = ({ articleId, user }) => {
  const { article, loading: loadingArticle, error: articleError, toggleFavorite } = useArticleDetail(articleId);
  const {
    comments,
    loading: loadingComments,
    error: commentsError,
    hasMore: hasMoreComments,
    loadMore: loadMoreComments,
    addComment,
    removeComment,
    likeComment,
  } = useComments(articleId);

  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [visibleCommentCounts, setVisibleCommentCounts] = useState<Record<string, number>>({});

  const INITIAL_VISIBLE_COMMENTS = 5;
  const COMMENTS_PER_EXPANSION = 10;

  const navigate = useNavigate();
  
  // État pour la pagination des sources
  const [sourcesPage, setSourcesPage] = useState(1);
  const SOURCES_PER_PAGE = 3; // Nombre de sources affichées par page

  const handleCommentKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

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

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTo || !replyText.trim()) return;

    try {
      await addComment({ article: articleId, parent: replyTo, content: replyText });
      setReplyText('');
      setReplyTo(null);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const commentsById = new Map(comments.map((comment) => [comment.id, comment]));
  const repliesByParent = new Map<number, Comment[]>();
  comments.forEach((comment) => {
    if (comment.parent === null) return;
    const siblings = repliesByParent.get(comment.parent) ?? [];
    siblings.push(comment);
    repliesByParent.set(comment.parent, siblings);
  });

  const renderComment = (comment: Comment, depth = 0): React.ReactNode => {
    const replies = repliesByParent.get(comment.id) ?? [];
    const isOwnComment = user?.username === comment.author;

    return (
      <article
        key={comment.id}
        style={{ marginLeft: `${Math.min(depth, 4) * 12}px` }}
        className={depth === 0
          ? `rounded-lg border p-4 sm:p-5 shadow-sm ${isOwnComment
              ? 'border-cyan-300 bg-cyan-50/70 dark:border-cyan-800 dark:bg-cyan-950/20'
              : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/50'}`
          : `border-b py-4 last:border-0 ${isOwnComment
              ? 'border-l-2 border-l-cyan-500 border-b-cyan-200 bg-cyan-500/5 pl-3 dark:border-b-cyan-900/60'
              : 'border-slate-200 dark:border-slate-800'}`}
      >
        <div className="flex justify-between items-start gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              aria-hidden="true"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${isOwnComment
                ? 'border-cyan-300 bg-cyan-100 text-cyan-800 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300'
                : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}
            >
              {comment.author.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-semibold text-slate-900 dark:text-slate-100 text-sm">{comment.author}</p>
                {isOwnComment && (
                  <span className="inline-flex items-center gap-1 rounded bg-cyan-100 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300">
                    <i className="bi bi-person-check" aria-hidden="true"></i> Vous
                  </span>
                )}
              </div>
              <time className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                {new Date(comment.created_at).toLocaleString()}
              </time>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => likeComment(comment.id)}
              aria-label={`${comment.is_liked ? 'Retirer le j’aime' : 'Aimer'} (${comment.likes_count})`}
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 ${
                comment.is_liked
                  ? 'text-cyan-600 dark:text-cyan-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400'
              }`}
            >
              <i className={`bi ${comment.is_liked ? 'bi-hand-thumbs-up-fill text-cyan-500' : 'bi-hand-thumbs-up'}`}></i>
              <span>{comment.likes_count}</span>
            </button>

            {user && (user.username === comment.author || user.is_staff) && (
              <button
                type="button"
                onClick={() => removeComment(comment.id)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors text-xs"
                title="Supprimer"
                aria-label="Supprimer le commentaire"
              >
                <i className="bi bi-trash3-fill"></i>
              </button>
            )}
          </div>
        </div>

        <p className="mt-3 text-slate-700 dark:text-slate-300 text-sm leading-6 whitespace-pre-wrap">
          {comment.content}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          {user && (
            <button
              type="button"
              onClick={() => {
                setReplyTo(replyTo === comment.id ? null : comment.id);
                setReplyText('');
              }}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-cyan-500/10 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"
            >
              <i className={`bi ${replyTo === comment.id ? 'bi-x' : 'bi-reply'}`}></i>
              {replyTo === comment.id ? 'Annuler' : 'Répondre'}
            </button>
          )}
          {replies.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <i className="bi bi-chat-dots" aria-hidden="true"></i>
              {replies.length} {replies.length > 1 ? 'réponses' : 'réponse'}
            </span>
          )}
        </div>

        {replyTo === comment.id && (
          <form onSubmit={handleReplySubmit} className="mt-3 space-y-2">
            <textarea
              aria-label={`Répondre à ${comment.author}`}
              onKeyDown={handleCommentKeyDown}
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 text-sm resize-y"
              rows={2}
              placeholder={`Répondre à ${comment.author}...`}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!replyText.trim()}
                className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-semibold px-3 py-1.5 rounded-md text-xs transition-colors"
              >
                <i className="bi bi-send"></i> Répondre
              </button>
            </div>
          </form>
        )}

        {replies.length > 0 && (
          <div className="mt-4 border-l-2 border-slate-200 dark:border-slate-700 pl-3 sm:pl-5">
            {renderCommentGroup(comment.id, replies, depth + 1)}
          </div>
        )}
      </article>
    );
  };

  const renderCommentGroup = (
    parentId: number | null,
    groupComments: Comment[],
    depth = 0
  ): React.ReactNode => {
    const groupKey = `${articleId}:${parentId ?? 'root'}`;
    const visibleCount = visibleCommentCounts[groupKey] ?? INITIAL_VISIBLE_COMMENTS;
    const visibleComments = groupComments.slice(0, visibleCount);

    return (
      <div className={depth === 0 ? 'space-y-3' : ''}>
        {visibleComments.map((comment) => renderComment(comment, depth))}
        {(groupComments.length > visibleCount || visibleCount > INITIAL_VISIBLE_COMMENTS) && (
          <div className="flex items-center gap-4 py-2">
            {groupComments.length > visibleCount && (
              <button
                type="button"
                onClick={() => setVisibleCommentCounts((previous) => ({
                  ...previous,
                  [groupKey]: visibleCount + COMMENTS_PER_EXPANSION,
                }))}
                className="inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-semibold text-cyan-700 dark:text-cyan-400 hover:bg-cyan-500/10 transition-colors"
              >
                <i className="bi bi-chevron-down" aria-hidden="true"></i>
                Voir {Math.min(COMMENTS_PER_EXPANSION, groupComments.length - visibleCount)} de plus
              </button>
            )}
            {visibleCount > INITIAL_VISIBLE_COMMENTS && (
              <button
                type="button"
                onClick={() => setVisibleCommentCounts((previous) => ({
                  ...previous,
                  [groupKey]: Math.max(INITIAL_VISIBLE_COMMENTS, visibleCount - COMMENTS_PER_EXPANSION),
                }))}
                className="inline-flex min-h-9 items-center rounded-md px-3 text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
              >
                Voir moins
              </button>
            )}
          </div>
        )}
      </div>
    );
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
        <section className="border-t border-slate-200 dark:border-slate-800 pt-8 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <i className="bi bi-chat-square-text text-lg text-cyan-600 dark:text-cyan-400" aria-hidden="true"></i>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Commentaires</h3>
              <span className="rounded-full bg-slate-200 dark:bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {comments.length}
              </span>
            </div>
          </div>

          {/* Formulaire pour laisser un commentaire */}
          {user ? (
            <form onSubmit={handleCommentSubmit} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 space-y-3">
              <label htmlFor="article-comment" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Ajouter un commentaire
              </label>
              <textarea
                id="article-comment"
                aria-label="Votre commentaire"
                onKeyDown={handleCommentKeyDown}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md p-3 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 text-sm transition-colors resize-y"
                rows={3}
                placeholder="Écrire un commentaire..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              ></textarea>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-semibold px-4 py-2 rounded-md text-sm transition-colors"
                >
                  <i className="bi bi-send"></i> Commenter
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 px-4 py-3">
              <i className="bi bi-info-circle text-slate-500 dark:text-slate-400" aria-hidden="true"></i>
              <p className="text-sm text-slate-600 dark:text-slate-400">Connectez-vous pour laisser un commentaire.</p>
            </div>
          )}

          {/* Liste des commentaires */}
          <div className="space-y-3 pt-1">
            {loadingComments && comments.length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400">Chargement des commentaires...</p>
            )}
            {commentsError && (
              <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{commentsError}</p>
            )}
            {!loadingComments && !commentsError && comments.length === 0 && (
              <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 px-5 py-8 text-center">
                <i className="bi bi-chat-left-dots text-xl text-slate-400" aria-hidden="true"></i>
                <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">Pas encore de commentaire</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">La conversation commence ici.</p>
              </div>
            )}
            {renderCommentGroup(
              null,
              comments.filter((comment) => comment.parent === null || !commentsById.has(comment.parent))
            )}
            {hasMoreComments && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={loadMoreComments}
                  disabled={loadingComments}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-cyan-700 dark:text-cyan-400 border border-slate-300 dark:border-slate-700 rounded-md hover:border-cyan-500/50 hover:bg-cyan-500/10 disabled:opacity-50 transition-colors"
                >
                  <i className="bi bi-arrow-down" aria-hidden="true"></i>
                  {loadingComments ? 'Chargement...' : 'Charger plus de commentaires'}
                </button>
              </div>
            )}
          </div>
        </section>

      </div>
    </main>
  );
};