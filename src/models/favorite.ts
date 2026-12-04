import { Article } from './article';

export interface Favorite {
  id: number;
  article: Article;
  added_at: string;
}