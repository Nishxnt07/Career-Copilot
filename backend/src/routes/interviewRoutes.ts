import { Router } from 'express';
import {
  createSession,
  getSessions,
  getSession,
  submitAnswer,
  deleteSession,
} from '../controllers/interviewController';
import { protect } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.use(protect);

router.post('/', asyncHandler(createSession));
router.get('/', asyncHandler(getSessions));
router.get('/:id', asyncHandler(getSession));
router.post('/:id/answer', asyncHandler(submitAnswer));
router.delete('/:id', asyncHandler(deleteSession));

export default router;
