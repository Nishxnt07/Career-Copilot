import { Router } from 'express';
import {
  upload,
  uploadResume,
  getResumes,
  deleteResume,
  analyzeATS,
  matchJobDescription,
  getReports,
  getReport,
  deleteReport,
  generateInsights,
  getInsights,
  getDashboardStats,
} from '../controllers/resumeController';
import { protect } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.use(protect);

router.get('/dashboard', asyncHandler(getDashboardStats));
router.post('/upload', upload.single('resume'), asyncHandler(uploadResume));
router.get('/', asyncHandler(getResumes));
router.delete('/:id', asyncHandler(deleteResume));
router.post('/analyze', asyncHandler(analyzeATS));
router.post('/match', asyncHandler(matchJobDescription));
router.get('/reports', asyncHandler(getReports));
router.get('/reports/:id', asyncHandler(getReport));
router.delete('/reports/:id', asyncHandler(deleteReport));
router.post('/insights', asyncHandler(generateInsights));
router.get('/insights', asyncHandler(getInsights));

export default router;
