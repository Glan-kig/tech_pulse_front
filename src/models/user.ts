export interface User {
  id: number | string;
  username: string;
  email: string;
  isStaff: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
}

export interface UpdateProfilePayload {
  username?: string;
  first_name?: string;
  last_name?: string;
}

export interface ChangePasswordPayload {
  old_password: string;
  new_password1: string;
  new_password2: string;
}