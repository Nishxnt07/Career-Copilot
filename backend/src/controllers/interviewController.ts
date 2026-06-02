import { Response } from 'express';
import { InterviewSession } from '../models/InterviewSession';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { generateInterviewQuestions, generateAnswerFeedback } from '../services/aiService';

export const createSession = async (req: AuthRequest, res: Response) => {
  const {
    title,
    role,
    jobDescription = '',
    categories = ['technical', 'behavioral', 'hr'],
    difficulty = 'medium',
    count = 8,
  } = req.body;
  const data = await generateInterviewQuestions(role, jobDescription, categories, difficulty, count);
  const questions = (data.questions as []) || [];
  const session = await InterviewSession.create({
    user: req.userId,
    title: title || `${role} Interview Prep`,
    role,
    jobDescription,
    questions,
  });
  res.status(201).json({ success: true, session });
};

export const getSessions = async (req: AuthRequest, res: Response) => {
  const sessions = await InterviewSession.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json({ success: true, sessions });
};

export const getSession = async (req: AuthRequest, res: Response) => {
  const session = await InterviewSession.findOne({ _id: req.params.id, user: req.userId });
  if (!session) throw new AppError('Session not found', 404);
  res.json({ success: true, session });
};

export const submitAnswer = async (req: AuthRequest, res: Response) => {
  const { questionId, answer } = req.body;
  const session = await InterviewSession.findOne({ _id: req.params.id, user: req.userId });
  if (!session) throw new AppError('Session not found', 404);
  const qIndex = session.questions.findIndex((q) => q._id?.toString() === questionId);
  if (qIndex === -1) throw new AppError('Question not found', 404);
  const question = session.questions[qIndex];
  const feedbackData = await generateAnswerFeedback(question.question, answer);
  session.questions[qIndex].userAnswer = answer;
  session.questions[qIndex].feedback =
    (feedbackData.feedback as string) || 'Good effort. Keep practicing.';
  const answered = session.questions.filter((q) => q.userAnswer).length;
  session.progress = Math.round((answered / session.questions.length) * 100);
  session.completed = session.progress === 100;
  await session.save();
  res.json({
    success: true,
    feedback: feedbackData,
    session,
  });
};

export const deleteSession = async (req: AuthRequest, res: Response) => {
  const result = await InterviewSession.deleteOne({ _id: req.params.id, user: req.userId });
  if (!result.deletedCount) throw new AppError('Session not found', 404);
  res.json({ success: true, message: 'Session deleted' });
};
