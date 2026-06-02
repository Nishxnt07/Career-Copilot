import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IQuestion {
  _id?: Types.ObjectId;
  question: string;
  category: 'technical' | 'behavioral' | 'hr';
  difficulty: 'easy' | 'medium' | 'hard';
  sampleAnswer?: string;
  userAnswer?: string;
  feedback?: string;
}

export interface IInterviewSession extends Document {
  user: Types.ObjectId;
  title: string;
  role: string;
  jobDescription?: string;
  questions: IQuestion[];
  progress: number;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new Schema<IQuestion>(
  {
    question: { type: String, required: true },
    category: { type: String, enum: ['technical', 'behavioral', 'hr'], required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    sampleAnswer: String,
    userAnswer: String,
    feedback: String,
  },
  { _id: true }
);

const interviewSessionSchema = new Schema<IInterviewSession>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    role: { type: String, required: true },
    jobDescription: { type: String },
    questions: [questionSchema],
    progress: { type: Number, default: 0, min: 0, max: 100 },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const InterviewSession = mongoose.model<IInterviewSession>(
  'InterviewSession',
  interviewSessionSchema
);
