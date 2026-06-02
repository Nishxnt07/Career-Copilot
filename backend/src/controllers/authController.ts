import { Response } from 'express';
import crypto from 'crypto';
import { body } from 'express-validator';
import { User } from '../models/User';
import { AuthRequest, signToken } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 characters'),
];

export const loginValidation = [
  body('email').isEmail(),
  body('password').notEmpty(),
];

export const register = async (req: AuthRequest, res: Response) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) throw new AppError('Email already registered', 400);
  const user = await User.create({ name, email, password });
  const token = signToken(user._id.toString());
  res.status(201).json({
    success: true,
    token,
    user: { id: user._id, name: user.name, email: user.email },
  });
};

export const login = async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  const token = signToken(user._id.toString());
  res.json({
    success: true,
    token,
    user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar, title: user.title },
  });
};

export const getMe = async (req: AuthRequest, res: Response) => {
  res.json({ success: true, user: req.user });
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  const { name, title, bio, avatar } = req.body;
  const user = await User.findByIdAndUpdate(
    req.userId,
    { name, title, bio, avatar },
    { new: true, runValidators: true }
  );
  res.json({ success: true, user });
};

export const forgotPassword = async (req: AuthRequest, res: Response) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return res.json({ success: true, message: 'If email exists, reset link sent' });
  }
  const resetToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpires = new Date(Date.now() + 3600000);
  await user.save();
  // In production: send email with reset link
  res.json({
    success: true,
    message: 'If email exists, reset link sent',
    ...(process.env.NODE_ENV === 'development' && { resetToken }),
  });
};

export const resetPassword = async (req: AuthRequest, res: Response) => {
  const { token, password } = req.body;
  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: Date.now() },
  }).select('+password');
  if (!user) throw new AppError('Invalid or expired token', 400);
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  res.json({ success: true, message: 'Password updated' });
};
