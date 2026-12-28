"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { Company, Internship, Application, User } from "@/lib/models";
import { ActionError, actionUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { notify } from "@/lib/notify";
import { ensureCompanySlug } from "@/lib/cascade";
import { uniqueInternshipSlug, alertMatchingStudents } from "@/lib/internship-service";
import { invalid, optUrl, reqStr, str, jsonField, emailField, type ActionState } from "@/lib/validation";
import { EMPLOYER_SETTABLE, STATUS_META, type ApplicationStatus } from "@/lib/constants";
import { appUrl } from "@/lib/utils";
import { HEALTH_REQUIREMENTS, MAX_HOURLY_PAY, MIN_HOURLY_PAY } from "@/lib/constants";
import { fmtDate, fromSiteTime, siteToday } from "@/lib/dates";
import { safe } from "./_safe";

/* ---------- Company ---------- */

const companySchema = z.object({
  name: reqStr("Company name", 120),
  tagline: str(140).default(""),
  description: z.string().trim().min(80, "Describe the company in at least 80 characters.").max(4000),
  website: optUrl,
  linkedin: optUrl,
  twitter: optUrl,
  instagram: optUrl,
  industry: reqStr("Industry", 80),
  size: reqStr("Company size", 20),
  foundedYear: z.coerce.number().int().min(1800).max(2100).optional().or(z.literal("").transform(() => undefined)),
  location: reqStr("Office location", 120),
  contactEmail: emailField,
  contactPhone: z.string().trim().max(20).regex(/^[+\d\s()-]*$/, "Use digits, spaces and + only.").default(""),
});

export async function saveCompanyAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = companySchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return invalid(parsed.error);
  return safe(async () => {
    const me = await actionUser("employer");
    const d = parsed.data;
    const fields = {
      name: d.name,
      tagline: d.tagline,
      description: d.description,
      website: d.website,
      socials: { linkedin: d.linkedin, twitter: d.twitter, instagram: d.instagram },
      industry: d.industry,
      size: d.size,
      foundedYear: d.foundedYear,
      location: d.location,
      contactEmail: d.contactEmail,
      contactPhone: d.contactPhone,
    };
    let company = await Company.findOne({ owner: me.id });
    const isNew = !company;
    if (!company) {
      company = new Company({ owner: me.id, slug: await ensureCompanySlug(d.name), ...fields });
    } else {
      if (company.name !== d.name) company.slug = await ensureCompanySlug(d.name, String(company._id));
      company.set(fields);
    }
    let submitted = false;
    if (company.verificationStatus === "incomplete" || company.verificationStatus === "rejected") {
      company.verificationStatus = "pending";
      company.verificationNote = "";
      submitted = true;
    }
    await company.save();
    if (submitted) {
      const admins = await User.find({ role: "admin", status: "active" }).select("_id").lean();
      await Promise.all(
        admins.map((a) =>
          notify({ user: a._id, type: "company_pending", title: `${company!.name} is waiting for verification`, link: `/admin/companies/${company!._id}` }),
        ),
      );
    }
    revalidatePath("/employer");
    return {
      ok: true,
      message: submitted
        ? isNew
          ? "Company saved and sent for verification. You can draft internships while you wait."
          : "Changes saved and sent for verification."
        : "Company profile saved.",
    };
  });
}

async function myCompany(userId: string) {
  const company = await Company.findOne({ owner: userId });
  if (!company) throw new ActionError("Set up your company profile first.");
  if (company.suspended) throw new ActionError("Your company account is suspended. Contact support.");
  return company;
}

/* ---------- Internships ---------- */

const lines = (max: number) =>
  z
    .string()
    .default("")
    .transform((v) => v.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean).slice(0, max));

const hourlyPay = z.coerce
  .number()
  .min(0)
  .max(MAX_HOURLY_PAY, "Enter an hourly amount in US dollars.")
  .default(0)
  .transform((n) => Math.round(n * 100) / 100);

const internshipSchema = z
  .object({
    title: reqStr("Title", 120),
    summary: str(240).default(""),
    description: z.string().trim().min(80, "Write at least 80 characters so students understand the role.").max(8000),
    responsibilities: lines(20),
    requirements: lines(20),
    perks: lines(12),
    qualifications: str(1000).default(""),
    category: reqStr("Category", 80),
    industry: str(80).default(""),
    jobType: z.enum(["internship", "externship", "first_job"]).default("internship"),
    experienceLevel: z.enum(["beginner", "intermediate", "advanced"]),
    workMode: z.enum(["remote", "onsite", "hybrid"], { message: "Choose where the intern will work." }),
    location: str(120).default(""),
    openings: z.coerce.number().int().min(1, "At least 1 opening.").max(500),
    durationMonths: z.coerce.number().int().min(1).max(24),
    startDate: z.string().optional().default(""),
    paid: z.enum(["yes", "no"]),
    stipendMin: hourlyPay,
    stipendMax: hourlyPay,
    academicCredit: z.literal("on").optional(),
    hoursPerWeek: z.union([z.literal("").transform(() => undefined), z.coerce.number().int("Use a whole number.").min(1, "Enter 1 to 40 hours.").max(40, "Enter 1 to 40 hours.")]).optional(),
    commute: str(120).default(""),
    workAuthorization: z.enum(["", "authorized", "cpt_opt"]).default(""),
    grantEligible: z.literal("on").optional(),
    deadline: z.string().min(1, "Set an application deadline."),
  })
  .superRefine((v, ctx) => {
    if (v.workMode !== "remote" && !v.location) ctx.addIssue({ code: "custom", path: ["location"], message: "Add a location for on-site or hybrid roles." });
    if (v.paid === "yes" && v.stipendMin < MIN_HOURLY_PAY) ctx.addIssue({ code: "custom", path: ["stipendMin"], message: `Enter at least $${MIN_HOURLY_PAY} an hour, the New Jersey minimum wage.` });
    if (v.paid === "yes" && v.stipendMax && v.stipendMin > v.stipendMax) ctx.addIssue({ code: "custom", path: ["stipendMax"], message: "Maximum must be at least the minimum." });
    const d = new Date(v.deadline);
    if (Number.isNaN(d.getTime())) ctx.addIssue({ code: "custom", path: ["deadline"], message: "Enter a valid date." });
  });

const questionsSchema = z
  .array(z.object({ _id: z.string().optional(), prompt: reqStr("Question", 300), required: z.boolean().default(true), kind: z.enum(["short", "long", "yesno"]).default("long") }))
  .max(10, "Use at most 10 questions.");

export async function saveInternshipAction(internshipId: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = internshipSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return invalid(parsed.error);
  const skillsRaw = jsonField<string[]>(fd, "skills", []);
  const skills = [...new Map(skillsRaw.map((s) => String(s).trim().slice(0, 60)).filter(Boolean).map((s) => [s.toLowerCase(), s])).values()].slice(0, 25);
  if (!skills.length) return { ok: false, error: "Check the highlighted fields.", fieldErrors: { skills: "Add at least one skill." } };
  const questions = questionsSchema.safeParse(jsonField(fd, "questions", []));
  if (!questions.success) return invalid(questions.error);
  const intent = fd.get("intent") === "publish" ? "publish" : "draft";

  let savedId = "";
  const res = await safe(async (): Promise<ActionState> => {
    const me = await actionUser("employer");
    const company = await myCompany(me.id);
    const d = parsed.data;
    const deadline = new Date(d.deadline);
    const today = siteToday();
    if (intent === "publish" && deadline < today) return { ok: false, fieldErrors: { deadline: "The deadline must be today or later." }, error: "Check the highlighted fields." };

    let doc = internshipId ? await Internship.findOne({ _id: internshipId, company: company._id }) : null;
    if (internshipId && !doc) throw new ActionError("Listing not found.");
    if (intent === "publish" && d.paid === "no" && d.academicCredit !== "on" && company.industry !== "Non-profit")
      return { ok: false, fieldErrors: { paid: "Unpaid roles must offer academic credit, unless you're a nonprofit. Add pay, or tick academic credit if a school is giving it." }, error: "Check the highlighted fields." };
    const fields = {
      title: d.title,
      summary: d.summary || d.description.slice(0, 200),
      description: d.description,
      responsibilities: d.responsibilities,
      requirements: d.requirements,
      perks: d.perks,
      qualifications: d.qualifications,
      skills,
      category: d.category,
      industry: d.industry || company.industry,
      jobType: d.jobType,
      experienceLevel: d.experienceLevel,
      workMode: d.workMode,
      location: d.workMode === "remote" ? d.location || "Remote" : d.location,
      openings: d.openings,
      durationMonths: d.durationMonths,
      startDate: d.startDate ? new Date(d.startDate) : undefined,
      stipend: d.paid === "yes" ? { paid: true, min: d.stipendMin, max: d.stipendMax || d.stipendMin, period: "hour" } : { paid: false, min: 0, max: 0, period: "hour" },
      academicCredit: d.academicCredit === "on",
      hoursPerWeek: d.hoursPerWeek,
      commute: d.commute,
      workAuthorization: d.workAuthorization,
      healthRequirements: HEALTH_REQUIREMENTS.filter((h) => fd.getAll("healthRequirements").includes(h)),
      grantEligible: d.paid === "yes" && d.grantEligible === "on",
      deadline,
      questions: questions.data.map((q) => ({ ...(q._id && isValidObjectId(q._id) ? { _id: q._id } : {}), prompt: q.prompt, required: q.required, kind: q.kind })),
    };
    if (!doc) {
      doc = new Internship({ ...fields, company: company._id, postedBy: me.id, slug: await uniqueInternshipSlug(d.title, company.name), status: "draft" });
    } else {
      if (doc.title !== d.title) doc.slug = await uniqueInternshipSlug(d.title, company.name, String(doc._id));
      doc.set(fields);
    }

    let message = "Draft saved.";
    if (intent === "publish") {
      if (company.verificationStatus !== "approved") {
        await doc.save();
        savedId = String(doc._id);
        return { ok: true, message: "Saved as a draft. You can publish once your company is verified." };
      }
      const settings = await getSettings();
      const needsReview = settings.requireInternshipApproval && !settings.autoApproveVerifiedCompanies;
      if (needsReview) {
        doc.status = "pending";
        message = "Sent for review. It goes live once an admin approves it.";
      } else {
        doc.status = "published";
        doc.publishedAt ??= new Date();
        message = "Published. Students can apply now.";
      }
    } else if (doc.status === "published" && internshipId) {
      message = "Changes saved. The listing is still live.";
    }
    await doc.save();
    savedId = String(doc._id);
    if (doc.status === "published") alertMatchingStudents(savedId).catch(console.error);
    if (doc.status === "pending") {
      const admins = await User.find({ role: "admin", status: "active" }).select("_id").lean();
      await Promise.all(admins.map((a) => notify({ user: a._id, type: "internship_pending", title: `Review: ${doc!.title}`, link: `/admin/internships?status=pending` })));
    }
    revalidatePath("/employer/internships");
    return { ok: true, message };
  });
  if (res.ok && !internshipId && savedId) redirect(`/employer/internships/${savedId}/edit?saved=1`);
  return res;
}

export async function setInternshipStatusAction(internshipId: string, status: "published" | "closed" | "draft"): Promise<ActionState> {
  return safe(async () => {
    const me = await actionUser("employer");
    const company = await myCompany(me.id);
    const doc = await Internship.findOne({ _id: internshipId, company: company._id });
    if (!doc) throw new ActionError("Listing not found.");
    if (status === "published") {
      if (company.verificationStatus !== "approved") throw new ActionError("Your company must be verified before publishing.");
      if (doc.status === "rejected") throw new ActionError("Edit the listing and submit it again — it was rejected in review.");
      const today = siteToday();
      if (doc.stipend?.paid && doc.stipend.period !== "hour") throw new ActionError("Edit the listing and set the pay in US dollars per hour before publishing.");
      if (doc.deadline < today) throw new ActionError("Move the deadline to a future date before reopening.");
      const settings = await getSettings();
      const needsReview = settings.requireInternshipApproval && !settings.autoApproveVerifiedCompanies && !doc.publishedAt;
      doc.status = needsReview ? "pending" : "published";
      if (doc.status === "published") doc.publishedAt ??= new Date();
    } else {
      doc.status = status;
    }
    await doc.save();
    if (doc.status === "published") alertMatchingStudents(String(doc._id)).catch(console.error);
    revalidatePath("/employer/internships");
    return { ok: true, message: doc.status === "pending" ? "Sent for review." : status === "published" ? "Published." : status === "closed" ? "Closed to new applications." : "Unpublished." };
  });
}

export async function deleteInternshipAction(internshipId: string): Promise<ActionState> {
  return safe(async () => {
    const me = await actionUser("employer");
    const company = await myCompany(me.id);
    const doc = await Internship.findOne({ _id: internshipId, company: company._id });
    if (!doc) throw new ActionError("Listing not found.");
    if (await Application.exists({ internship: doc._id })) {
      doc.status = "closed";
      await doc.save();
      revalidatePath("/employer/internships");
      return { ok: true, message: "This listing has applicants, so it was closed instead of deleted. Their applications stay in your pipeline." };
    }
    await doc.deleteOne();
    revalidatePath("/employer/internships");
    return { ok: true, message: "Listing deleted." };
  });
}

/* ---------- Applications ---------- */

async function myApplication(userId: string, applicationId: string) {
  if (!isValidObjectId(applicationId)) throw new ActionError("Application not found.");
  const company = await Company.findOne({ owner: userId }).select("_id name");
  if (!company) throw new ActionError("Application not found.");
  const app = await Application.findOne({ _id: applicationId, company: company._id }).populate<{ internship: { _id: unknown; title: string } }>("internship", "title");
  if (!app) throw new ActionError("Application not found.");
  return { app, company };
}

const STATUS_COPY: Partial<Record<ApplicationStatus, string>> = {
  viewed: "The employer has viewed your application.",
  shortlisted: "Good news — you've been shortlisted.",
  interview: "You've been invited to interview.",
  offered: "Congratulations — you've received an offer!",
  hired: "You've been marked as hired. Congratulations!",
  rejected: "The employer has decided not to move forward this time. Keep going — new listings arrive every day.",
};

async function applyStatus(app: Awaited<ReturnType<typeof myApplication>>["app"], companyName: string, status: ApplicationStatus, note?: string) {
  if (app.status === "withdrawn") throw new ActionError("The candidate withdrew this application.");
  if (app.status === status) return;
  app.status = status;
  app.timeline.push({ status, at: new Date(), note: note || undefined });
  await app.save();
  await notify({
    user: app.student,
    type: "status_update",
    title: `${STATUS_META[status].label}: ${app.internship.title}`,
    body: `${companyName} — ${STATUS_COPY[status] ?? "Your application status changed."}`,
    link: `/student/applications/${app._id}`,
    email: status === "viewed" ? undefined : { pref: "emailStatusUpdates", subject: `Update on your application: ${app.internship.title}` },
  });
}

export async function updateApplicationStatusAction(applicationId: string, _: ActionState, fd: FormData): Promise<ActionState> {
  const status = z.enum(EMPLOYER_SETTABLE as [ApplicationStatus, ...ApplicationStatus[]]).safeParse(fd.get("status"));
  if (!status.success) return { ok: false, error: "Choose a valid status." };
  const note = String(fd.get("note") ?? "").trim().slice(0, 500);
  return safe(async () => {
    const me = await actionUser("employer");
    const { app, company } = await myApplication(me.id, applicationId);
    await applyStatus(app, company.name, status.data, note);
    revalidatePath(`/employer/applications/${applicationId}`);
    return { ok: true, message: `Marked as ${STATUS_META[status.data].label.toLowerCase()}.` };
  });
}

export async function bulkStatusAction(ids: string[], status: "shortlisted" | "rejected"): Promise<ActionState> {
  return safe(async () => {
    const me = await actionUser("employer");
    if (!["shortlisted", "rejected"].includes(status)) throw new ActionError("Choose a valid status.");
    let n = 0;
    for (const id of ids.slice(0, 100)) {
      try {
        const { app, company } = await myApplication(me.id, id);
        if (app.status === "withdrawn" || app.status === status) continue;
        await applyStatus(app, company.name, status);
        n++;
      } catch {
        /* skip */
      }
    }
    revalidatePath("/employer/internships");
    return { ok: true, message: `${n} application${n === 1 ? "" : "s"} updated.` };
  });
}

/** Called when an employer opens an application — moves "submitted" to "viewed" silently. */
export async function markViewedAction(applicationId: string) {
  try {
    const me = await actionUser("employer");
    const { app, company } = await myApplication(me.id, applicationId);
    if (app.status === "submitted") await applyStatus(app, company.name, "viewed");
  } catch {
    /* ignore */
  }
}

export async function addNoteAction(applicationId: string, _: ActionState, fd: FormData): Promise<ActionState> {
  const text = String(fd.get("text") ?? "").trim();
  if (!text) return { ok: false, fieldErrors: { text: "Write a note first." } };
  return safe(async () => {
    const me = await actionUser("employer");
    const { app } = await myApplication(me.id, applicationId);
    app.notes.push({ author: me.id as never, text: text.slice(0, 2000), at: new Date() });
    await app.save();
    revalidatePath(`/employer/applications/${applicationId}`);
    return { ok: true, message: "Note added." };
  });
}

export async function setRatingAction(applicationId: string, rating: number): Promise<ActionState> {
  return safe(async () => {
    const me = await actionUser("employer");
    const { app } = await myApplication(me.id, applicationId);
    app.rating = Math.max(0, Math.min(5, Math.round(rating)));
    await app.save();
    return { ok: true };
  });
}

const interviewSchema = z
  .object({
    date: z.string().min(1, "Pick a date."),
    time: z.string().regex(/^\d{2}:\d{2}$/, "Pick a time."),
    durationMins: z.coerce.number().int().min(10).max(480).default(30),
    mode: z.enum(["video", "phone", "in-person"]),
    link: optUrl,
    location: str(200).default(""),
    instructions: str(1500).default(""),
  })
  .superRefine((v, ctx) => {
    if (v.mode === "video" && !v.link) ctx.addIssue({ code: "custom", path: ["link"], message: "Add the meeting link." });
    if (v.mode === "in-person" && !v.location) ctx.addIssue({ code: "custom", path: ["location"], message: "Add the address." });
  });

export async function scheduleInterviewAction(applicationId: string, _: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = interviewSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return invalid(parsed.error);
  return safe(async () => {
    const me = await actionUser("employer");
    const { app, company } = await myApplication(me.id, applicationId);
    if (app.status === "withdrawn" || app.status === "rejected") throw new ActionError("This application is closed.");
    const d = parsed.data;
    const at = fromSiteTime(d.date, d.time);
    if (Number.isNaN(at.getTime()) || at < new Date()) return { ok: false, fieldErrors: { date: "Pick a time in the future." }, error: "Check the highlighted fields." };
    const rescheduled = Boolean(app.interview?.at);
    app.interview = { at, durationMins: d.durationMins, mode: d.mode, link: d.link, location: d.location, instructions: d.instructions };
    if (app.status !== "interview") {
      app.status = "interview";
      app.timeline.push({ status: "interview", at: new Date() });
    }
    await app.save();
    const when = fmtDate(at, "meeting");
    const where = d.mode === "video" ? d.link : d.mode === "in-person" ? d.location : "Phone call — the employer will call you";
    await notify({
      user: app.student,
      type: "interview",
      title: `${rescheduled ? "Interview rescheduled" : "Interview invitation"}: ${app.internship.title}`,
      body: `${company.name} — ${when}`,
      link: `/student/applications/${app._id}`,
      email: {
        pref: "emailStatusUpdates",
        subject: `${rescheduled ? "Rescheduled" : "Interview invitation"}: ${app.internship.title} at ${company.name}`,
        blocks: [
          { kind: "p", text: `${company.name} would like to interview you for ${app.internship.title}.` },
          {
            kind: "facts",
            rows: [
              ["When", `${when}`],
              ["Length", `${d.durationMins} minutes`],
              ["Format", d.mode === "in-person" ? "In person" : d.mode === "video" ? "Video call" : "Phone call"],
              ["Where", where],
            ],
          },
          ...(d.instructions ? [{ kind: "p" as const, text: d.instructions }] : []),
          { kind: "button", label: "View details", href: `${appUrl()}/student/applications/${app._id}` },
        ],
      },
    });
    revalidatePath(`/employer/applications/${applicationId}`);
    return { ok: true, message: rescheduled ? "Interview rescheduled and the candidate was notified." : "Interview scheduled and invitation sent." };
  });
}
