import { useState, useEffect } from 'react';
import { Category } from '../models';
import { getCategories } from '../services/api';

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const response: any = await getCategories();
        
        // Gestion de la pagination DRF (response.results) ou tableau brut
        if (Array.isArray(response)) {
          setCategories(response);
        } else if (response && Array.isArray(response.results)) {
          setCategories(response.results);
        } else {
          setCategories([]);
        }
      } catch (err: any) {
        setError(err.message || 'Erreur chargement catégories.');
      } finally {
        setLoading(false);
      }
    };

    fetchCats();
  }, []);

  return { categories, loading, error };
};