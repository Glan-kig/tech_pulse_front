import { useState, useEffect, useCallback } from 'react';
import { Comment, CreateCommentPayload } from '../models';
import { getComments, createComment, deleteComment, toggleLikeComment } from '../services/api';

export const useComments = (articleId?: number) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getComments();
      // Filtrer par article si un ID est passé
      const filtered = articleId ? data.filter((c) => c.article === articleId) : data;
      setComments(filtered);
    } catch (err: any) {
      setError(err.message || 'Erreur lors du chargement des commentaires.');
    } finally {
      setLoading(false);
    }
  }, [articleId]);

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
    error,
    addComment,
    removeComment,
    likeComment: handleLikeComment,
    refetch: fetchComments,
  };
};