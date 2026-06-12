import { Router } from 'express';
import { CefrLevel } from '@prisma/client';
import { z } from 'zod';

import { validateBody } from '../middleware/validate.js';
import {
  clearRefreshCookieOptions,
  loginGoogle,
  loginLocal,
  logout,
  publicUser,
  refresh,
  refreshCookieOptions,
  registerLocal,
} from '../services/authService.js';

export const authRouter = Router();

const REFRESH_COOKIE = 'refreshToken';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  level: z.nativeEnum(CefrLevel).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const googleSchema = z.object({
  idToken: z.string().min(1),
});

authRouter.post('/register', validateBody(registerSchema), async (req, res, next) => {
  try {
    const { email, password, level } = req.body as z.infer<typeof registerSchema>;
    const { user, tokens } = await registerLocal(email, password, level ?? CefrLevel.A1);
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, refreshCookieOptions);
    res.status(201).json({ user: publicUser(user), accessToken: tokens.accessToken });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body as z.infer<typeof loginSchema>;
    const { user, tokens } = await loginLocal(email, password);
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, refreshCookieOptions);
    res.json({ user: publicUser(user), accessToken: tokens.accessToken });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/google', validateBody(googleSchema), async (req, res, next) => {
  try {
    const { idToken } = req.body as z.infer<typeof googleSchema>;
    const { user, tokens } = await loginGoogle(idToken);
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, refreshCookieOptions);
    res.json({ user: publicUser(user), accessToken: tokens.accessToken });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/refresh', async (req, res, next) => {
  try {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (!token) {
      res.status(401).json({ error: 'NoRefresh', message: 'No refresh token' });
      return;
    }
    const tokens = await refresh(token);
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, refreshCookieOptions);
    res.json({ accessToken: tokens.accessToken });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', async (req, res, next) => {
  try {
    await logout(req.cookies?.[REFRESH_COOKIE]);
    res.clearCookie(REFRESH_COOKIE, clearRefreshCookieOptions);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
