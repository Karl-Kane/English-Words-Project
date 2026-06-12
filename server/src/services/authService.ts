import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import { CefrLevel, AuthProvider, type User } from '@prisma/client';

import { prisma } from '../lib/prisma.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/jwt.js';
import { verifyGoogleIdToken } from '../lib/google.js';
import { HttpError } from '../middleware/errorHandler.js';
import { env } from '../config/env.js';

const BCRYPT_ROUNDS = 12;
const REFRESH_TTL_MS = parseTtlToMs(env.JWT_REFRESH_TTL);

function parseTtlToMs(ttl: string): number {
  const match = /^(\d+)([smhd])$/.exec(ttl);
  if (!match) throw new Error(`Invalid TTL: ${ttl}`);
  const value = Number(match[1]);
  const unit = match[2];
  const multiplier = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[unit]!;
  return value * multiplier;
}

const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
}

async function issueTokens(user: Pick<User, 'id' | 'email'>): Promise<IssuedTokens> {
  const jti = crypto.randomUUID();
  const accessToken = signAccessToken({ sub: user.id, email: user.email });
  const refreshToken = signRefreshToken({ sub: user.id, jti });
  const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);
  await prisma.refreshToken.create({
    data: {
      id: jti,
      tokenHash: hashToken(refreshToken),
      userId: user.id,
      expiresAt,
    },
  });
  return { accessToken, refreshToken };
}

export const publicUser = (user: User) => ({
  id: user.id,
  email: user.email,
  currentLevel: user.currentLevel,
  provider: user.provider,
});

export async function registerLocal(
  email: string,
  password: string,
  level: CefrLevel,
): Promise<{ user: User; tokens: IssuedTokens }> {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new HttpError(409, 'Email already registered', 'EmailTaken');

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      provider: AuthProvider.LOCAL,
      currentLevel: level,
    },
  });
  const tokens = await issueTokens(user);
  return { user, tokens };
}

export async function loginLocal(
  email: string,
  password: string,
): Promise<{ user: User; tokens: IssuedTokens }> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash) {
    throw new HttpError(401, 'Invalid credentials', 'InvalidCredentials');
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new HttpError(401, 'Invalid credentials', 'InvalidCredentials');

  const tokens = await issueTokens(user);
  return { user, tokens };
}

export async function loginGoogle(idToken: string): Promise<{ user: User; tokens: IssuedTokens }> {
  let profile;
  try {
    profile = await verifyGoogleIdToken(idToken);
  } catch {
    throw new HttpError(401, 'Invalid Google ID token', 'InvalidGoogleToken');
  }
  if (!profile.emailVerified) {
    throw new HttpError(401, 'Google email not verified', 'EmailNotVerified');
  }

  let user = await prisma.user.findFirst({
    where: {
      OR: [{ googleId: profile.googleId }, { email: profile.email }],
    },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: profile.email,
        googleId: profile.googleId,
        provider: AuthProvider.GOOGLE,
      },
    });
  } else if (!user.googleId) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { googleId: profile.googleId, provider: AuthProvider.GOOGLE },
    });
  }

  const tokens = await issueTokens(user);
  return { user, tokens };
}

export async function refresh(refreshToken: string): Promise<IssuedTokens> {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new HttpError(401, 'Invalid refresh token', 'InvalidRefresh');
  }

  const stored = await prisma.refreshToken.findUnique({ where: { id: payload.jti } });
  if (!stored || stored.revokedAt || stored.tokenHash !== hashToken(refreshToken)) {
    throw new HttpError(401, 'Refresh token revoked', 'RevokedRefresh');
  }
  if (stored.expiresAt < new Date()) {
    throw new HttpError(401, 'Refresh token expired', 'ExpiredRefresh');
  }

  const user = await prisma.user.findUnique({ where: { id: stored.userId } });
  if (!user) throw new HttpError(401, 'User not found', 'NoUser');

  // Rotate: revoke old, issue new
  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });
  return issueTokens(user);
}

export async function logout(refreshToken: string | undefined): Promise<void> {
  if (!refreshToken) return;
  try {
    const payload = verifyRefreshToken(refreshToken);
    await prisma.refreshToken.updateMany({
      where: { id: payload.jti, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } catch {
    // Silently ignore — logout should be idempotent
  }
}

const baseCookieOptions = {
  httpOnly: true as const,
  secure: env.NODE_ENV === 'production',
  // В проде фронт (Vercel) и API (Railway) — разные сайты, поэтому
  // кросс-сайтовой cookie нужен SameSite=None (+Secure). Локально
  // оба на localhost — достаточно более строгого Lax.
  sameSite: env.NODE_ENV === 'production' ? ('none' as const) : ('lax' as const),
  path: '/api/auth',
};

export const refreshCookieOptions = { ...baseCookieOptions, maxAge: REFRESH_TTL_MS };

// Для clearCookie опции должны совпадать с res.cookie, но БЕЗ maxAge:
// иначе Express отправит «удаляющую» cookie с Max-Age и браузер её оставит.
export const clearRefreshCookieOptions = baseCookieOptions;
