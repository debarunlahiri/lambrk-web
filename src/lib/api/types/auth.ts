export interface AuthResponse {
  recoveryToken?: string;
  recoveryTokenQR?: string;
  generatedPassword?: string;
  isNewUser?: boolean;
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: {
    id: string;
    username: string;
    displayName: string;
    bio: string | null;
    location: string | null;
    website: string | null;
    avatarUrl: string | null;
    headerImageUrl: string | null;
    isActive: boolean;
    isVerified: boolean;
    karma: number;
    followerCount?: number;
    followingCount?: number;
    friendCount?: number;
    createdAt: string;
    updatedAt: string;
  };
}

export interface RegisterRequest {
  bio?: string;
  username: string;
  email?: string;
  password?: string;
  displayName: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}
