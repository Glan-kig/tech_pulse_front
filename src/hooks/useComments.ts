import { useState, useEffect, useCallback } from 'react';
import { Comment, CreateCommentPayload } from '../models';
import { getComments, createComment, deleteComment, toggleLikeComment } from '../services/api';

export const useComments = (articleId?: number) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!articleId) {
        setComments([]);
        setHasMore(false);
        return;
      }
      const data = await getComments(articleId);
      setComments(data.results);
      setPage(1);
      setHasMore(Boolean(data.next));
    } catch (err: any) {
      setError(err.message || 'Erreur lors du chargement des commentaires.');
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  const loadMore = async () => {
    if (!articleId || !hasMore || loading) return;
    setLoading(true);
    try {
      const nextPage = page + 1;
      const data = await getComments(articleId, nextPage);
      setComments((prev) => [...prev, ...data.results]);
      setPage(nextPage);
      setHasMore(Boolean(data.next));
    } catch (err: any) {
      setError(err.message || 'Erreur lors du chargement des commentaires.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const addComment = async (payload: CreateCommentPayload) => {
    try {
      const newComment = await createComment(payload);
      setComments((prev) => [newComment, ...prev]);
      return newComment;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Impossible de publier le commentaire.');
    }
  };

  const removeComment = async (commentId: number) => {
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err: any) {
      console.error('Erreur suppression commentaire:', err);
    }
  };

  const handleLikeComment = async (commentId: number) => {
    try {
      const res = await toggleLikeComment(commentId);
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? {
                ...c,
                likes_count: res.likes_count,
                is_liked: res.status === 'liked',
              }
            : c
        )
      );
    } catch (err: any) {
      console.error('Erreur like commentaire:', err);
    }
  };

  return {
    comments,
    loading,
    hasMore,
    error,
    loadMore,
    addComment,
    removeComment,
    likeComment: handleLikeComment,
    refetch: fetchComments,
  };
};