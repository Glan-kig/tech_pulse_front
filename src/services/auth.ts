const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export interface AuthTokens {
  access: string;
  refresh: string;
}

// 1. Inscription Classique
export const registerUser = async (data: Record<string, string>) => {
  const response = await fetch(`${API_URL}/auth/registration/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(JSON.stringify(errorData));
  }
  return response.json();
};

// 2. Connexion Classique (JWT)
export const loginUser = async (credentials: Record<string, string>) => {
  const response = await fetch(`${API_URL}/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  if (!response.ok) {
    throw new Error('Identifiants invalides');
  }
  return response.json(); // { access, refresh }
};

// 3. Connexion via Google (envoi du id_token / access_token à Django)
export const loginWithGoogle = async (idToken: string, accessToken?: string) => {
  const response = await fetch(`${API_URL}/auth/google/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      id_token: idToken,
      access_token: accessToken || idToken // Envoie les deux alternatives au backend
    }),
  });
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.detail || 'Échec de la connexion avec Google');
  }
  return response.json();
};