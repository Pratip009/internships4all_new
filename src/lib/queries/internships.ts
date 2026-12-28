import "server-only";
import type { FilterQuery, SortOrder } from "mongoose";
import { connectDB } from "@/lib/db";
import { Company, Internship, type InternshipDoc, Application, StudentProfile } from "@/lib/models";
import { escapeRegex, toInt } from "@/lib/utils";
import { PAGE_SIZE } from "@/lib/constants";
import { computeMatch } from "@/lib/match";
import { siteToday } from "@/lib/dates";
import { expandFields } from "@/lib/taxonomy-defaults";

export type SearchParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const many = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? v.split(",") : []).filter(Boolean);

export const LIST_FIELDS =
  "title slug summary company workMode location stipend durationMonths deadline skills category jobType academicCredit commute experienceLevel featured publishedAt applicationsCount openings";

/** Only listings a student can actually see and apply to. */
export function liveFilter(): FilterQuery<InternshipDoc> {
  return { status: "published", deadline: { $gte: siteToday() } };
}

export async function searchInternships(sp: SearchParams, extra: FilterQuery<InternshipDoc> = {}) {
  await connectDB();
  const filter: FilterQuery<InternshipDoc> = { ...liveFilter(), ...extra };
  const and: FilterQuery<InternshipDoc>[] = [];

  const q = first(sp.q).trim().slice(0, 80);
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    const companyIds = await Company.find({ name: rx }).select("_id").limit(50).lean();
    and.push({
      $or: [{ title: rx }, { skills: rx }, { summary: rx }, { category: rx }, { company: { $in: companyIds.map((c) => c._id) } }],
    });
  }
  const location = first(sp.location).trim().slice(0, 60);
  if (location) and.push({ $or: [{ location: new RegExp(escapeRegex(location), "i") }, { workMode: "remote" }] });

  const modes = many(sp.mode).filter((m) => ["remote", "onsite", "hybrid"].includes(m));
  if (modes.length) filter.workMode = { $in: modes };

  const pay = first(sp.pay);
  if (pay === "paid") filter["stipend.paid"] = true;
  if (pay === "unpaid") filter["stipend.paid"] = false;
  if (pay === "credit") filter.academicCredit = true;
  const minStipend = toInt(first(sp.minStipend), 0);
  if (minStipend > 0) and.push({ "stipend.paid": true, "stipend.period": "hour", $or: [{ "stipend.max": { $gte: minStipend } }, { "stipend.min": { $gte: minStipend } }] });

  const maxDuration = toInt(first(sp.duration), 0);
  if (maxDuration > 0) filter.durationMonths = { $lte: maxDuration };

  const categories = many(sp.category);
  if (categories.length) filter.category = { $in: expandFields(categories) };
  const types = many(sp.type);
  // Listings saved before job types existed have none, and count as internships.
  const others = ["externship", "first_job"];
  if (types.includes("internship")) filter.jobType = { $nin: others.filter((t) => !types.includes(t)) } as never;
  else if (types.length) filter.jobType = { $in: types.filter((t) => others.includes(t)) } as never;
  const industry = first(sp.industry);
  if (industry) filter.industry = industry;
  const level = first(sp.level);
  if (["beginner", "intermediate", "advanced"].includes(level)) filter.experienceLevel = level as never;
  const company = first(sp.company);
  if (company) {
    const c = await Company.findOne({ slug: company }).select("_id").lean();
    filter.company = c?._id ?? null;
  }
  if (and.length) filter.$and = and;

  const sortKey = first(sp.sort);
  const sort: Record<string, SortOrder> =
    sortKey === "deadline" ? { deadline: 1 } : sortKey === "stipend" ? { "stipend.max": -1, "stipend.min": -1 } : { featured: -1, publishedAt: -1 };

  const page = toInt(first(sp.page), 1);
  const [items, total] = await Promise.all([
    Internship.find(filter)
      .sort(sort)
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .select(LIST_FIELDS)
      .populate("company", "name slug logo verificationStatus")
      .lean(),
    Internship.countDocuments(filter),
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** Score live listings against a student's skills and preferences; excludes ones already applied to. */
export async function recommendedFor(userId: string, limit = 6) {
  await connectDB();
  const profile = await StudentProfile.findOne({ user: userId }).select("skills preferences location completion resume.url").lean();
  const applied = await Application.find({ student: userId }).select("internship").lean();
  const exclude = applied.map((a) => a.internship);
  const skills = profile?.skills ?? [];
  const prefs = profile?.preferences;

  const or: FilterQuery<InternshipDoc>[] = [];
  if (skills.length) or.push({ skills: { $in: skills.map((s) => new RegExp(`^${escapeRegex(s)}$`, "i")) } });
  if (prefs?.categories?.length) or.push({ category: { $in: expandFields(prefs.categories) } });

  const base = { ...liveFilter(), _id: { $nin: exclude } };
  const pool = await Internship.find(or.length ? { ...base, $or: or } : base)
    .sort({ publishedAt: -1 })
    .limit(60)
    .select(LIST_FIELDS)
    .populate("company", "name slug logo verificationStatus")
    .lean();

  const st = { skills, preferences: prefs, location: profile?.location, completion: profile?.completion, hasResume: Boolean(profile?.resume?.url) };
  const scored = pool.map((i) => {
    const m = computeMatch(st, i);
    return { item: i, score: m.score + (i.featured ? 2 : 0), matched: m.matched, match: m };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}
