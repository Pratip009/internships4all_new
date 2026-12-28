export const ROLES = ["student", "employer", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const WORK_MODES = [
  { value: "remote", label: "Remote" },
  { value: "onsite", label: "On-site" },
  { value: "hybrid", label: "Hybrid" },
] as const;
export type WorkMode = (typeof WORK_MODES)[number]["value"];

export const JOB_TYPES = [
  { value: "internship", label: "Internship" },
  { value: "externship", label: "Externship" },
  { value: "first_job", label: "First job" },
] as const;
export const jobTypeLabel = (t?: string | null) => JOB_TYPES.find((x) => x.value === t)?.label ?? "Internship";

export const HEALTH_REQUIREMENTS = ["Immunization records", "TB test", "Background check", "Drug screening", "CPR/BLS certification", "HIPAA training", "Liability insurance"] as const;

export const WORK_AUTHORIZATION = [
  { value: "", label: "Not specified" },
  { value: "authorized", label: "Must be authorized to work in the US" },
  { value: "cpt_opt", label: "Must be authorized to work in the US; CPT and OPT students welcome" },
] as const;

/** New Jersey Career Accelerator Internship Grant Program: rules for employers. Check each year. */
export const GRANT_RULES_URL = "https://www.nj.gov/highereducation/documents/pdf/caigp/CAIGPEligibilityandRequirements2026.pdf";

/** Lowest hourly pay a paid listing can offer: New Jersey's minimum wage for most employers from January 1, 2027. Review every January. */
export const MIN_HOURLY_PAY = 16.48;
export const MAX_HOURLY_PAY = 500;

/** The home page shows listing counts only once there are this many live roles. */
export const MIN_ROLES_TO_SHOW_COUNT = 30;

export const EXPERIENCE_LEVELS = [
  { value: "beginner", label: "No experience needed" },
  { value: "intermediate", label: "Some experience" },
  { value: "advanced", label: "Experienced" },
] as const;

export const DURATIONS = [1, 2, 3, 4, 6, 12] as const;

export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-1000", "1000+"] as const;

export const APPLICATION_STATUSES = [
  "submitted",
  "viewed",
  "shortlisted",
  "interview",
  "offered",
  "hired",
  "rejected",
  "withdrawn",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const STATUS_META: Record<ApplicationStatus, { label: string; tone: "neutral" | "info" | "good" | "warn" | "bad" }> = {
  submitted: { label: "Applied", tone: "neutral" },
  viewed: { label: "Viewed", tone: "info" },
  shortlisted: { label: "Shortlisted", tone: "warn" },
  interview: { label: "Interview", tone: "warn" },
  offered: { label: "Offer", tone: "good" },
  hired: { label: "Hired", tone: "good" },
  rejected: { label: "Not selected", tone: "bad" },
  withdrawn: { label: "Withdrawn", tone: "neutral" },
};

/** The forward path an application travels. Used by the route tracker. */
export const ROUTE_STOPS: ApplicationStatus[] = ["submitted", "viewed", "shortlisted", "interview", "offered"];

/** Statuses an employer is allowed to set. */
export const EMPLOYER_SETTABLE: ApplicationStatus[] = ["viewed", "shortlisted", "interview", "offered", "hired", "rejected"];

export const INTERNSHIP_STATUSES = ["draft", "pending", "published", "closed", "rejected"] as const;
export type InternshipStatus = (typeof INTERNSHIP_STATUSES)[number];

export const REPORT_REASONS = [
  "Fake or scam listing",
  "Asks for payment",
  "Misleading information",
  "Inappropriate content",
  "Harassment or abuse",
  "Other",
] as const;

export const MAX_RESUME_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
export const PAGE_SIZE = 12;
