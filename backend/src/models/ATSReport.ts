import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IATSReport extends Document {
  user: Types.ObjectId;
  resume: Types.ObjectId;
  title: string;
  atsScore: number;
  missingKeywords: string[];
  foundKeywords: string[];
  skills: { name: string; present: boolean; importance: string }[];
  formattingIssues: string[];
  recommendations: string[];
  summary: string;
  jobDescription?: Types.ObjectId;
  matchPercentage?: number;
  createdAt: Date;
  updatedAt: Date;
}

const atsReportSchema = new Schema<IATSReport>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resume: { type: Schema.Types.ObjectId, ref: 'Resume', required: true },
    title: { type: String, required: true },
    atsScore: { type: Number, required: true, min: 0, max: 100 },
    missingKeywords: [{ type: String }],
    foundKeywords: [{ type: String }],
    skills: [
      {
        name: String,
        present: Boolean,
        importance: { type: String, enum: ['high', 'medium', 'low'] },
      },
    ],
    formattingIssues: [{ type: String }],
    recommendations: [{ type: String }],
    summary: { type: String },
    jobDescription: { type: Schema.Types.ObjectId, ref: 'JobDescription' },
    matchPercentage: { type: Number, min: 0, max: 100 },
  },
  { timestamps: true }
);

export const ATSReport = mongoose.model<IATSReport>('ATSReport', atsReportSchema);
