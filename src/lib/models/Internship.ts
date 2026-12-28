import { Schema, type Types, type InferSchemaType } from "mongoose";
import { model } from "./_helpers";

const question = new Schema(
  {
    prompt: { type: String, required: true, maxlength: 300 },
    required: { type: Boolean, default: true },
    kind: { type: String, enum: ["short", "long", "yesno"], default: "long" },
  },
  { _id: true },
);

const internshipSchema = new Schema(
  {
    company: { type: Schema.Types.ObjectId, ref: "Company", required: true, index: true },
    postedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true },
    summary: { type: String, default: "", maxlength: 240 },
    description: { type: String, required: true, maxlength: 8000 },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    qualifications: { type: String, default: "", maxlength: 1000 },
    perks: { type: [String], default: [] },
    skills: { type: [String], default: [], index: true },
    category: { type: String, default: "", index: true },
    industry: { type: String, default: "" },
    jobType: { type: String, enum: ["internship", "externship", "first_job"], default: "internship", index: true },
    experienceLevel: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
    workMode: { type: String, enum: ["remote", "onsite", "hybrid"], required: true, index: true },
    location: { type: String, default: "", index: true },
    openings: { type: Number, default: 1, min: 1 },
    durationMonths: { type: Number, required: true, min: 1, max: 24 },
    startDate: Date,
    stipend: {
      paid: { type: Boolean, default: true },
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      period: { type: String, enum: ["hour", "month", "week", "lumpsum"], default: "hour" },
    },
    academicCredit: { type: Boolean, default: false },
    hoursPerWeek: { type: Number, min: 1, max: 40 },
    commute: { type: String, default: "", maxlength: 120 },
    workAuthorization: { type: String, enum: ["", "authorized", "cpt_opt"], default: "" },
    healthRequirements: { type: [String], default: [] },
    grantEligible: { type: Boolean, default: false },
    deadline: { type: Date, required: true, index: true },
    questions: { type: [question], default: [] },
    status: { type: String, enum: ["draft", "pending", "published", "closed", "rejected"], default: "draft", index: true },
    moderationNote: { type: String, default: "" },
    featured: { type: Boolean, default: false, index: true },
    views: { type: Number, default: 0 },
    applicationsCount: { type: Number, default: 0 },
    publishedAt: Date,
    alertsSentAt: Date,
  },
  { timestamps: true },
);
internshipSchema.index(
  { title: "text", skills: "text", summary: "text", description: "text" },
  { weights: { title: 10, skills: 6, summary: 3, description: 1 }, name: "internship_text" },
);
internshipSchema.index({ status: 1, deadline: 1, publishedAt: -1 });

export type InternshipDoc = InferSchemaType<typeof internshipSchema> & { _id: Types.ObjectId };
export const Internship = model("Internship", internshipSchema);
