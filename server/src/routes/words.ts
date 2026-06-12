import { Router } from 'express';

import { authGuard } from '../middleware/authGuard.js';
import {
  advanceToNextSet,
  getCurrentSet,
  getStats,
} from '../services/wordSelection.js';

export const wordsRouter = Router();

wordsRouter.use(authGuard);

wordsRouter.get('/current', async (req, res, next) => {
  try {
    const set = await getCurrentSet(req.user!.sub);
    res.json(set);
  } catch (err) {
    next(err);
  }
});

wordsRouter.post('/next', async (req, res, next) => {
  try {
    const set = await advanceToNextSet(req.user!.sub);
    res.json(set);
  } catch (err) {
    next(err);
  }
});

wordsRouter.get('/stats', async (req, res, next) => {
  try {
    const stats = await getStats(req.user!.sub);
    res.json({ stats });
  } catch (err) {
    next(err);
  }
});
