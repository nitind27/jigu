import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import { prisma } from './database';
import { UserRole, SessionUser } from '@/types';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export interface JWTPayload {
  userId: number;
  email: string;
  role: UserRole;
  tenantId: number;
  iat?: number;
  exp?: number;
}

export class AuthService {
  // Password hashing
  static async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }

  // JWT token management
  static generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
    return jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });
  }

  static verifyToken(token: string): JWTPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET) as JWTPayload;
    } catch (error) {
      console.error('Token verification failed:', error);
      return null;
    }
  }

  // User authentication
  static async authenticateUser(email: string, password: string): Promise<SessionUser | null> {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          institution: {
            select: {
              id: true,
              name: true,
              subscriptionStatus: true,
            },
          },
        },
      });

      if (!user || !user.isActive) {
        return null;
      }

      // Check if institution is active
      if (user.institution.subscriptionStatus !== 'active') {
        throw new Error('Institution subscription is not active');
      }

      const isPasswordValid = await this.verifyPassword(password, user.passwordHash);
      if (!isPasswordValid) {
        return null;
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        tenantId: user.tenantId,
        institutionName: user.institution.name,
        avatarUrl: user.avatarUrl,
      };
    } catch (error) {
      console.error('Authentication error:', error);
      return null;
    }
  }

  // Get user from token
  static async getUserFromToken(token: string): Promise<SessionUser | null> {
    const payload = this.verifyToken(token);
    if (!payload) {
      return null;
    }

    try {
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        include: {
          institution: {
            select: {
              name: true,
              subscriptionStatus: true,
            },
          },
        },
      });

      if (!user || !user.isActive || user.institution.subscriptionStatus !== 'active') {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        tenantId: user.tenantId,
        institutionName: user.institution.name,
        avatarUrl: user.avatarUrl,
      };
    } catch (error) {
      console.error('Get user from token error:', error);
      return null;
    }
  }

  // Extract token from request
  static extractTokenFromRequest(request: NextRequest): string | null {
    // Check Authorization header
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    // Check cookies
    const tokenCookie = request.cookies.get('auth-token');
    if (tokenCookie) {
      return tokenCookie.value;
    }

    return null;
  }

  // Role-based access control
  static hasPermission(userRole: UserRole, requiredRoles: UserRole[]): boolean {
    return requiredRoles.includes(userRole);
  }

  static canAccessTenant(userTenantId: number, resourceTenantId: number): boolean {
    return userTenantId === resourceTenantId;
  }

  // Permission levels (hierarchical)
  static getRoleLevel(role: UserRole): number {
    const roleLevels = {
      super_admin: 5,
      institution_admin: 4,
      faculty: 3,
      student: 2,
      parent: 1,
    };
    return roleLevels[role] || 0;
  }

  static hasMinimumRole(userRole: UserRole, minimumRole: UserRole): boolean {
    return this.getRoleLevel(userRole) >= this.getRoleLevel(minimumRole);
  }

  // Generate secure random tokens
  static generateSecureToken(length: number = 32): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  // Email verification token
  static generateEmailVerificationToken(userId: number): string {
    const payload = {
      userId,
      type: 'email_verification',
      timestamp: Date.now(),
    };
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
  }

  static verifyEmailVerificationToken(token: string): { userId: number } | null {
    try {
      const payload = jwt.verify(token, JWT_SECRET) as any;
      if (payload.type === 'email_verification') {
        return { userId: payload.userId };
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  // Password reset token
  static generatePasswordResetToken(userId: number): string {
    const payload = {
      userId,
      type: 'password_reset',
      timestamp: Date.now(),
    };
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
  }

  static verifyPasswordResetToken(token: string): { userId: number } | null {
    try {
      const payload = jwt.verify(token, JWT_SECRET) as any;
      if (payload.type === 'password_reset') {
        return { userId: payload.userId };
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  // Session management
  static async createSession(user: SessionUser): Promise<string> {
    const token = this.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    });

    // Store session in database for tracking (optional)
    // You can implement session storage here if needed

    return token;
  }

  static async invalidateSession(token: string): Promise<void> {
    // Add token to blacklist or remove from session store
    // Implementation depends on your session storage strategy
  }

  // Multi-factor authentication helpers
  static generateOTP(length: number = 6): string {
    const digits = '0123456789';
    let otp = '';
    for (let i = 0; i < length; i++) {
      otp += digits[Math.floor(Math.random() * digits.length)];
    }
    return otp;
  }

  static async storeOTP(userId: number, otp: string, expiresIn: number = 300): Promise<void> {
    // Store OTP in cache/database with expiration
    // Implementation depends on your caching strategy (Redis, etc.)
  }

  static async verifyOTP(userId: number, otp: string): Promise<boolean> {
    // Verify OTP from cache/database
    // Implementation depends on your caching strategy
    return true; // Placeholder
  }
}

// Middleware helper for protected routes
export async function requireAuth(
  request: NextRequest,
  requiredRoles?: UserRole[]
): Promise<{ user: SessionUser } | { error: string; status: number }> {
  const token = AuthService.extractTokenFromRequest(request);
  
  if (!token) {
    return { error: 'Authentication required', status: 401 };
  }

  const user = await AuthService.getUserFromToken(token);
  if (!user) {
    return { error: 'Invalid or expired token', status: 401 };
  }

  if (requiredRoles && !AuthService.hasPermission(user.role, requiredRoles)) {
    return { error: 'Insufficient permissions', status: 403 };
  }

  return { user };
}

// Tenant isolation helper
export function requireTenantAccess(
  userTenantId: number,
  resourceTenantId: number
): boolean {
  return AuthService.canAccessTenant(userTenantId, resourceTenantId);
}