export interface Comment {
  id: number;
  article: number;
  author: string; // Lexicalement le username dans DRF
  content: string;
  created_at: string;
  likes_count: number;
  is_liked: boolean;
}

export interface CreateCommentPayload {
  article: number;
  content: string;
}