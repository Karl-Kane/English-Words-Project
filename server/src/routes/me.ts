import { Router } from 'express';
import { CefrLevel } from '@prisma/client';
import { z } from 'zod';

import { authGuard } from '../middleware/authGuard.js';
import { validateBody } from '../middleware/validate.js';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import { publicUser } from '../services/authService.js';

export const meRouter = Router();

meRouter.use(authGuard);

meRouter.get('/', async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
    if (!user) throw new HttpError(404, 'User not found', 'NoUser');
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

const patchSchema = z.object({
  currentLevel: z.nativeEnum(CefrLevel),
});

meRouter.patch('/', validateBody(patchSchema), async (req, res, next) => {
  try {
    const { currentLevel } = req.body as z.infer<typeof patchSchema>;
    const user = await prisma.user.update({
      where: { id: req.user!.sub },
      data: { currentLevel },
    });
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});
