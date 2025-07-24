// Authentication related types
export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'jobseeker' | 'employer';
  profile?: UserProfile;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  bio?: string;
  skills?: string[];
  experience?: string;
  education?: string;
  location?: string;
  avatar_url?: string;
  resume_url?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'jobseeker' | 'employer';
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordReset {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
