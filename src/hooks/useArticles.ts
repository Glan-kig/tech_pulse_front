import { useState, useEffect, useCallback } from 'react';
import { Article } from '../models';
import { getArticleById } from '../services/api';
import { fetchArticles, toggleFavoriteArticle } from '../services/api';

export const useArticles = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [count, setCount] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Stockage des filtres actuels
  const [filters, setFilters] = useState<{ q?: string; category?: number | '' }>({});

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchArticles(page, filters.category, filters.q);
      setArticles(data.results);
      setCount(data.count);
    } catch (err: any) {
        if (err.status === 404) {
            setArticles([]);
        } else {
            setError(err.message || 'Erreur lors du chargement des articles');
        }
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const toggleFavorite = async (articleId: number) => {
    try {
      await toggleFavoriteArticle(articleId);
      // Mise à jour réactive de l'état is_favorited dans la liste localement
      setArticles((prev) =>
        prev.map((art) =>
          art.id === articleId ? { ...art, is_favorited: !art.is_favorited } : art
        )
      );
    } catch (err: any) {
      console.error('Erreur lors du changement de favori:', err);
    }
  };

  const refetch = (newFilters?: { q?: string; category?: number | '' }) => {
    if (newFilters !== undefined) {
      setFilters(newFilters);
      setPage(1); // Réinitialiser à la page 1 si les filtres changent
    } else {
      loadArticles();
    }
  };

  return {
    articles,
    count,
    page,
    setPage,
    loading,
    error,
    refetch,
    toggleFavorite,
    filters,
    setFilters,
  };
};

export const useArticleDetail = (articleId: number | string) => {
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!articleId) return;
    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getArticleById(articleId);
        setArticle(data);
      } catch (err: any) {
        setError(err.message || "Impossible de charger l'article.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [articleId]);

  const toggleFavorite = async () => {
    if (!article) return;
    try {
      await toggleFavoriteArticle(article.id);
      setArticle((prev) => prev ? { ...prev, is_favorited: !prev.is_favorited } : null);
    } catch (err: any) {
      console.error('Erreur lors du changement de favori:', err);
    }
  };

  return { article, loading, error, setArticle, toggleFavorite };
};