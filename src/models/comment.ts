export interface Comment {
  id: number;
  article: number;
  parent: number | null;
  author: string; // Lexicalement le username dans DRF
  content: string;
  created_at: string;
  likes_count: number;
  is_liked: boolean;
}

export interface CreateCommentPayload {
  article: number;
  parent?: number;
  content: string;
}