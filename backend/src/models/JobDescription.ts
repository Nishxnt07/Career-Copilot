import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IJobDescription extends Document {
  user: Types.ObjectId;
  title: string;
  company?: string;
  content: string;
  extractedSkills: string[];
  extractedKeywords: string[];
  createdAt: Date;
  updatedAt: Date;
}

const jobDescriptionSchema = new Schema<IJobDescription>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    company: { type: String },
    content: { type: String, required: true },
    extractedSkills: [{ type: String }],
    extractedKeywords: [{ type: String }],
  },
  { timestamps: true }
);

export const JobDescription = mongoose.model<IJobDescription>('JobDescription', jobDescriptionSchema);
