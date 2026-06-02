import { Response } from 'express';
import multer from 'multer';
import { Resume } from '../models/Resume';
import { ATSReport } from '../models/ATSReport';
import { JobDescription } from '../models/JobDescription';
import { CareerInsight } from '../models/CareerInsight';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { uploadFile, readResumeBuffer } from '../services/s3Service';
import { parseResumePDF } from '../services/resumeParser';
import {
  analyzeResumeATS,
  matchResumeToJD,
  generateCareerInsights,
} from '../services/aiService';

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed'));
  },
});

export const uploadResume = async (req: AuthRequest, res: Response) => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const { key, url } = await uploadFile(
    req.file.buffer,
    req.userId!,
    req.file.originalname,
    req.file.mimetype
  );
  const parsedText = await parseResumePDF(req.file.buffer);
  const resume = await Resume.create({
    user: req.userId,
    fileName: key.split('/').pop() || req.file.originalname,
    originalName: req.file.originalname,
    s3Key: key,
    s3Url: url,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
    parsedText,
  });
  res.status(201).json({ success: true, resume });
};

export const getResumes = async (req: AuthRequest, res: Response) => {
  const resumes = await Resume.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json({ success: true, resumes });
};

export const deleteResume = async (req: AuthRequest, res: Response) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.userId });
  if (!resume) throw new AppError('Resume not found', 404);
  await Resume.deleteOne({ _id: resume._id });
  res.json({ success: true, message: 'Resume deleted' });
};

export const analyzeATS = async (req: AuthRequest, res: Response) => {
  const { resumeId, title, jobDescriptionId } = req.body;
  const resume = await Resume.findOne({ _id: resumeId, user: req.userId });
  if (!resume) throw new AppError('Resume not found', 404);
  let jdContent: string | undefined;
  if (jobDescriptionId) {
    const jd = await JobDescription.findOne({ _id: jobDescriptionId, user: req.userId });
    jdContent = jd?.content;
  }
  let text = resume.parsedText?.trim() || '';
  if (!text) {
    const buffer = await readResumeBuffer(resume.s3Key);
    if (buffer) {
      text = await parseResumePDF(buffer);
      if (text) {
        resume.parsedText = text;
        await resume.save();
      }
    }
  }
  if (!text) {
    throw new AppError(
      'Could not extract text from this PDF. Try a text-based PDF (not a scanned image) or re-upload.',
      400
    );
  }
  const analysis = await analyzeResumeATS(text, jdContent);
  const report = await ATSReport.create({
    user: req.userId,
    resume: resume._id,
    title: title || `ATS Analysis - ${resume.originalName}`,
    atsScore: (analysis.atsScore as number) || 0,
    missingKeywords: (analysis.missingKeywords as string[]) || [],
    foundKeywords: (analysis.foundKeywords as string[]) || [],
    skills: (analysis.skills as []) || [],
    formattingIssues: (analysis.formattingIssues as string[]) || [],
    recommendations: (analysis.recommendations as string[]) || [],
    summary: (analysis.summary as string) || '',
    jobDescription: jobDescriptionId,
  });
  res.status(201).json({ success: true, report });
};

export const matchJobDescription = async (req: AuthRequest, res: Response) => {
  const { resumeId, jobDescription, title, company } = req.body;
  const resume = await Resume.findOne({ _id: resumeId, user: req.userId });
  if (!resume) throw new AppError('Resume not found', 404);
  let text = resume.parsedText?.trim() || '';
  if (!text) {
    const buffer = await readResumeBuffer(resume.s3Key);
    if (buffer) {
      text = await parseResumePDF(buffer);
      if (text) {
        resume.parsedText = text;
        await resume.save();
      }
    }
  }
  if (!text || !jobDescription) {
    throw new AppError('Resume text and job description required', 400);
  }
  const jd = await JobDescription.create({
    user: req.userId,
    title: title || 'Job Match',
    company,
    content: jobDescription,
  });
  const match = await matchResumeToJD(text, jobDescription);
  const report = await ATSReport.create({
    user: req.userId,
    resume: resume._id,
    title: `JD Match - ${title || jd.title}`,
    atsScore: (match.matchPercentage as number) || 0,
    missingKeywords: (match.keywordGaps as string[]) || [],
    foundKeywords: (match.strengths as string[]) || [],
    skills: ((match.missingSkills as string[]) || []).map((s: string) => ({
      name: s,
      present: false,
      importance: 'high',
    })),
    formattingIssues: [],
    recommendations: (match.suggestedImprovements as string[]) || [],
    summary: `Match score: ${match.matchPercentage}%`,
    jobDescription: jd._id,
    matchPercentage: (match.matchPercentage as number) || 0,
  });
  res.status(201).json({ success: true, report, jobDescription: jd, match });
};

export const getReports = async (req: AuthRequest, res: Response) => {
  const reports = await ATSReport.find({ user: req.userId })
    .populate('resume', 'originalName')
    .sort({ createdAt: -1 });
  res.json({ success: true, reports });
};

export const getReport = async (req: AuthRequest, res: Response) => {
  const report = await ATSReport.findOne({ _id: req.params.id, user: req.userId }).populate(
    'resume'
  );
  if (!report) throw new AppError('Report not found', 404);
  res.json({ success: true, report });
};

export const deleteReport = async (req: AuthRequest, res: Response) => {
  const result = await ATSReport.deleteOne({ _id: req.params.id, user: req.userId });
  if (!result.deletedCount) throw new AppError('Report not found', 404);
  res.json({ success: true, message: 'Report deleted' });
};

export const generateInsights = async (req: AuthRequest, res: Response) => {
  const { resumeId, targetRole } = req.body;
  const resume = await Resume.findOne({ _id: resumeId, user: req.userId });
  if (!resume) throw new AppError('Resume not found', 404);
  const text = resume.parsedText || '';
  const data = await generateCareerInsights(text, targetRole);
  const insight = await CareerInsight.create({
    user: req.userId,
    resume: resume._id,
    skillGaps: (data.skillGaps as []) || [],
    recommendedTechnologies: (data.recommendedTechnologies as string[]) || [],
    learningRoadmap: (data.learningRoadmap as []) || [],
    careerRecommendations: (data.careerRecommendations as string[]) || [],
    targetRoles: (data.targetRoles as string[]) || [],
    summary: (data.summary as string) || '',
  });
  res.status(201).json({ success: true, insight });
};

export const getInsights = async (req: AuthRequest, res: Response) => {
  const insights = await CareerInsight.find({ user: req.userId })
    .populate('resume', 'originalName')
    .sort({ createdAt: -1 });
  res.json({ success: true, insights });
};

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  const [resumes, reports, sessions, insights] = await Promise.all([
    Resume.countDocuments({ user: req.userId }),
    ATSReport.find({ user: req.userId }).sort({ createdAt: -1 }).limit(10),
    import('../models/InterviewSession').then((m) =>
      m.InterviewSession.find({ user: req.userId }).sort({ createdAt: -1 }).limit(5)
    ),
    CareerInsight.find({ user: req.userId }).sort({ createdAt: -1 }).limit(3),
  ]);
  const avgScore =
    reports.length > 0
      ? Math.round(reports.reduce((s, r) => s + r.atsScore, 0) / reports.length)
      : 0;
  const latestReport = reports[0];
  res.json({
    success: true,
    stats: {
      totalResumes: resumes,
      totalReports: reports.length,
      averageAtsScore: avgScore,
      latestScore: latestReport?.atsScore || 0,
      interviewSessions: sessions.length,
      insightsCount: insights.length,
    },
    recentReports: reports,
    recentSessions: sessions,
    recentInsights: insights,
  });
};
