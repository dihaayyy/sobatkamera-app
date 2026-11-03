const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RequestOtpRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  new_password: string;
}

export interface ApiResponse<T = unknown> {
  status: boolean;
  message: string;
  data?: T;
}

export interface User {
  user_id: string;
  name: string;
  fullname?: string;
  email: string;
  role: 'USER' | 'ADMIN';
  is_verified: boolean;
  created_at: string;
  avatar?: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

// Error dari API, membawa field `error` dari backend (mis. { code: 'EMAIL_NOT_VERIFIED' })
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: { code?: string; [key: string]: unknown },
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

class AuthService {
  private async makeRequest<T>(
    endpoint: string, 
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'POST',
    body?: unknown
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new ApiError(data.message || 'Something went wrong', response.status, data.error);
      }

      return data;
    } catch (error) {
      console.error(`Auth API Error (${endpoint}):`, error);
      throw error;
    }
  }

  async register(userData: RegisterRequest): Promise<ApiResponse> {
    return this.makeRequest('/auth/register', 'POST', userData);
  }

  async verifyOtp(otpData: VerifyOtpRequest): Promise<ApiResponse> {
    return this.makeRequest('/auth/verify-otp', 'POST', otpData);
  }

  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    return this.makeRequest('/auth/login', 'POST', credentials);
  }

  async requestOtp(requestData: RequestOtpRequest): Promise<ApiResponse> {
    return this.makeRequest('/auth/request-otp', 'POST', requestData);
  }

  async forgotPassword(email: string): Promise<ApiResponse> {
    return this.makeRequest('/auth/forgot-password', 'POST', { email });
  }

  async resetPassword(data: ResetPasswordRequest): Promise<ApiResponse> {
    return this.makeRequest('/auth/reset-password', 'POST', data);
  }

  // Cabut token di backend.
  async logout(token: string): Promise<void> {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(3000),
    });
  }

  // Cookie management
  setCookie(name: string, value: string, days: number = 7) {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; secure; samesite=strict`;
  }

  getCookie(name: string): string | null {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop()?.split(';').shift() || null;
    }
    return null;
  }

  removeCookie(name: string) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  }

  // Check if token is valid (basic check)
  isTokenValid(token: string): boolean {
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }
}

export const authService = new AuthService();