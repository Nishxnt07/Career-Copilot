import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICareerInsight extends Document {
  user: Types.ObjectId;
  resume?: Types.ObjectId;
  skillGaps: { skill: string; priority: string; reason: string }[];
  recommendedTechnologies: string[];
  learningRoadmap: { phase: string; items: string[]; duration: string }[];
  careerRecommendations: string[];
  targetRoles: string[];
  summary: string;
  createdAt: Date;
  updatedAt: Date;
}

const careerInsightSchema = new Schema<ICareerInsight>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resume: { type: Schema.Types.ObjectId, ref: 'Resume' },
    skillGaps: [
      {
        skill: String,
        priority: { type: String, enum: ['high', 'medium', 'low'] },
        reason: String,
      },
    ],
    recommendedTechnologies: [{ type: String }],
    learningRoadmap: [
      {
        phase: String,
        items: [String],
        duration: String,
      },
    ],
    careerRecommendations: [{ type: String }],
    targetRoles: [{ type: String }],
    summary: { type: String },
  },
  { timestamps: true }
);

export const CareerInsight = mongoose.model<ICareerInsight>('CareerInsight', careerInsightSchema);
