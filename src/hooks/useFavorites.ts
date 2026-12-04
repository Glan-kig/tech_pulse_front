import { useState, useEffect } from 'react';
import { Favorite } from '../models';
import { getFavorites, toggleFavoriteArticle } from '../services/api';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError(null);

      const response: any = await getFavorites();

      // Si la réponse est paginée, les éléments sont dans `response.results`
      // Sinon, la réponse est directement le tableau `response`
      const data = Array.isArray(response) ? response : (response?.results || []);

      setFavorites(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Impossible de charger vos favoris.');
      setFavorites([]); // Sécurité : s'assurer que favorites reste un tableau
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (articleId: number) => {
    try {
      // Suppression optimiste de l'état UI
      setFavorites((prev) => 
        Array.isArray(prev) ? prev.filter((fav) => fav.article?.id !== articleId) : []
      );
      await toggleFavoriteArticle(articleId);
    } catch (err: any) {
      fetchFavorites();
    }
  };
  
  useEffect(() => {
    fetchFavorites();
  }, []);

  return { favorites, loading, error, removeFavorite, refreshFavorites: fetchFavorites };
};