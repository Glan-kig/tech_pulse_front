import { Category } from './category';
import { Source } from './source';

export interface Article {
  id: number;
  title: string;
  summary: string;
  ai_summary?: string | null;
  image_url?: string | null;
  slug?: string | null;
  created_at: string;
  is_new: boolean;
  category: Category | null;
  sources: Source[];
  is_favorited: boolean;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}