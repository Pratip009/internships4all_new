"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Sparkles, Loader2 } from "lucide-react";
import { draftListingAction } from "@/lib/actions/ai";
import { Dialog } from "@/components/ui/dialog";
import { Plus, Trash2, GripVertical } from "lucide-react";
import { saveInternshipAction } from "@/lib/actions/employer";
import { Input, Textarea, Select, Checkbox } from "@/components/ui/field";
import { TagInput } from "@/components/ui/tag-input";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";
import { useActionToast } from "@/components/ui/use-action-toast";
import { DURATIONS, GRANT_RULES_URL, HEALTH_REQUIREMENTS, JOB_TYPES, MAX_HOURLY_PAY, MIN_HOURLY_PAY, WORK_AUTHORIZATION } from "@/lib/constants";
import { siteDay } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { useKeepOnReset } from "@/components/ui/use-keep-on-reset";

type Q = { _id?: string; prompt: string; required: boolean; kind: "short" | "long" | "yesno" };
export type InternshipFormValues = {
  title: string; summary: string; description: string; responsibilities: string; requirements: string; perks: string; qualifications: string;
  category: string; industry: string; jobType: string; experienceLevel: string; workMode: string; location: string; openings: number; durationMonths: number;
  startDate: string; paid: "yes" | "no"; stipendMin: number; stipendMax: number; academicCredit: boolean; hoursPerWeek: number; commute: string; workAuthorization: string; healthRequirements: string[]; grantEligible: boolean; deadline: string; skills: string[]; questions: Q[];
};

const SKILL_SUGGESTIONS = ["Communication", "JavaScript", "React", "Python", "Figma", "Excel", "SQL", "Content writing", "SEO", "Social media", "Data analysis", "Node.js"];

export function InternshipForm({
  id,
  initial,
  status,
  categories,
  locations,
  canPublish,
  aiEnabled = false,
}: {
  id: string | null;
  initial: InternshipFormValues;
  status: string;
  categories: string[];
  locations: string[];
  canPublish: boolean;
  aiEnabled?: boolean;
}) {
  const [state, action] = useActionState(saveInternshipAction.bind(null, id), {});
  useActionToast(state);
  const [skills, setSkills] = useState(initial.skills);
  const [questions, setQuestions] = useState<Q[]>(initial.questions);
  const [mode, setMode] = useState(initial.workMode);
  const [paid, setPaid] = useState(initial.paid);
  const fe = state.fieldErrors ?? {};
  const today = siteDay();
  const live = status === "published";

  const section = "space-y-5 rounded-panel border border-line bg-paper-raised p-5 sm:p-7";
  const formRef = useRef<HTMLFormElement>(null);
  useKeepOnReset(formRef);
  const [aiOpen, setAiOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [drafting, startDraft] = useTransition();
  const val = (name: string) => (formRef.current?.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "";
  const put = (name: string, v: string) => {
    const el = formRef.current?.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
    if (el) el.value = v;
  };
  const draft = () =>
    startDraft(async () => {
      const r = await draftListingAction({ title: val("title"), notes, category: val("category"), workMode: mode, experienceLevel: val("experienceLevel") });
      if (!r.ok) return void toast.error(r.error);
      put("summary", r.data.summary);
      put("description", r.data.description);
      put("responsibilities", r.data.responsibilities.join("\n"));
      put("requirements", r.data.requirements.join("\n"));
      put("perks", r.data.perks.join("\n"));
      put("qualifications", r.data.qualifications);
      setSkills((cur) => [...cur, ...r.data.skills.filter((k) => !cur.some((c) => c.toLowerCase() === k.toLowerCase()))].slice(0, 25));
      setAiOpen(false);
      toast.success("Draft added — review and edit before publishing.");
    });
  return (
    <form ref={formRef} action={action} className="max-w-3xl space-y-5 pb-10" noValidate>
      {aiEnabled && (
        <div className="flex flex-wrap items-center gap-3 rounded-panel bg-sky px-5 py-4 text-white">
          <Sparkles size={20} />
          <p className="flex-1 text-sm">Add a title, then let AI draft the description, responsibilities, requirements and skills.</p>
          <Button variant="white" size="sm" onClick={() => (val("title").trim().length < 3 ? toast.error("Add a title first.") : setAiOpen(true))}>
            Write with AI
          </Button>
        </div>
      )}
      <Dialog open={aiOpen} onClose={() => setAiOpen(false)} title="Draft this listing with AI">
        <div className="space-y-4">
          <Textarea label="Anything specific?" optional rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1500} placeholder="e.g. Work on our React Native app, weekly mentor 1:1s, must know basic JavaScript" />
          <p className="text-sm text-ink-muted">This fills the fields below. Existing text in those fields will be replaced. Pay, dates and location stay as you set them.</p>
          <Button className="w-full" onClick={draft} disabled={drafting}>
            {drafting ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} {drafting ? "Writing…" : "Write draft"}
          </Button>
        </div>
      </Dialog>
      <input type="hidden" name="skills" value={JSON.stringify(skills)} />
      <input type="hidden" name="questions" value={JSON.stringify(questions)} />

      <div className={section}>
        <Select name="jobType" label="Type" defaultValue={initial.jobType} hint="Choose Externship for supervised hours that are part of a training program.">
          {JOB_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </Select>
        <Input name="title" label="Title" required defaultValue={initial.title} maxLength={120} placeholder="Medical Assistant Extern" error={fe.title} />
        <Input name="summary" label="One-line summary" optional defaultValue={initial.summary} maxLength={240} placeholder="Support patient intake and vitals at our Journal Square clinic." hint="Shown in search results." />
        <div className="grid gap-5 sm:grid-cols-2">
          <Select name="category" label="Field" required defaultValue={initial.category} error={fe.category}>
            <option value="" disabled>
              Choose a field
            </option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
          <Select name="experienceLevel" label="Experience needed" defaultValue={initial.experienceLevel}>
            <option value="beginner">No experience needed</option>
            <option value="intermediate">Some experience</option>
            <option value="advanced">Experienced</option>
          </Select>
        </div>
      </div>

      <div className={section}>
        <h2 className="text-lg font-bold">The role</h2>
        <Textarea name="description" label="Description" required rows={8} defaultValue={initial.description} maxLength={8000} error={fe.description} hint="What the intern will work on, who they'll work with and what they'll learn." />
        <Textarea name="responsibilities" label="Responsibilities" optional rows={5} defaultValue={initial.responsibilities} hint="One per line." />
        <Textarea name="requirements" label="Requirements" optional rows={5} defaultValue={initial.requirements} hint="One per line." />
        <Textarea name="qualifications" label="Education or eligibility" optional rows={2} defaultValue={initial.qualifications} placeholder="Open to current college students and training program graduates" />
        <div>
          <p className="mb-1.5 text-sm font-semibold">Skills</p>
          <TagInput value={skills} onChange={setSkills} suggestions={SKILL_SUGGESTIONS} max={25} invalid={!!fe.skills} placeholder="Add skills students should have" />
          {fe.skills ? <p className="mt-1.5 text-sm text-rose">{fe.skills}</p> : <p className="mt-1.5 text-sm text-ink-muted">We alert students whose profiles list these skills.</p>}
        </div>
        <Textarea name="perks" label="Perks" optional rows={3} defaultValue={initial.perks} placeholder={"Certificate\nLetter of recommendation\nFlexible hours"} hint="One per line." />
      </div>

      <div className={section}>
        <h2 className="text-lg font-bold">Where and when</h2>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Work mode</legend>
          <div className="flex rounded-field bg-paper-sunk p-1 sm:w-fit">
            {[["remote", "Remote"], ["onsite", "On-site"], ["hybrid", "Hybrid"]].map(([v, l]) => (
              <label key={v} className={cn("flex-1 cursor-pointer rounded-[7px] px-5 py-2 text-center text-sm font-medium", mode === v ? "bg-paper-raised shadow-sm" : "text-ink-muted")}>
                <input type="radio" name="workMode" value={v} checked={mode === v} onChange={() => setMode(v!)} className="sr-only" />
                {l}
              </label>
            ))}
          </div>
          {fe.workMode && <p className="mt-1.5 text-sm text-rose">{fe.workMode}</p>}
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input name="location" label={mode === "remote" ? "Location" : "City"} optional={mode === "remote"} defaultValue={initial.location} list="int-loc" placeholder={mode === "remote" ? "Remote" : "Journal Square, Jersey City"} error={fe.location} />
          <datalist id="int-loc">
            {locations.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
          <Input name="openings" label="Openings" type="number" min={1} max={500} required defaultValue={initial.openings} error={fe.openings} />
          <Select name="durationMonths" label="Duration" defaultValue={String(initial.durationMonths)}>
            {DURATIONS.map((d) => (
              <option key={d} value={d}>
                {d} {d === 1 ? "month" : "months"}
              </option>
            ))}
          </Select>
          <Input name="startDate" label="Start date" type="date" optional defaultValue={initial.startDate} min={today} hint="Leave empty for “Immediately”." />
          <Input name="hoursPerWeek" label="Hours per week" type="number" min={1} max={40} optional defaultValue={initial.hoursPerWeek || ""} error={fe.hoursPerWeek} />
          {mode !== "remote" && <Input name="commute" label="Getting there" optional maxLength={120} defaultValue={initial.commute} placeholder="5 min walk from Journal Square PATH" hint="Nearest PATH, light rail or bus stop." />}
          <Input name="deadline" label="Apply by" type="date" required defaultValue={initial.deadline} min={live ? undefined : today} error={fe.deadline} />
        </div>
      </div>

      <div className={section}>
        <h2 className="text-lg font-bold">Requirements to start</h2>
        <Select name="workAuthorization" label="Work authorization" defaultValue={initial.workAuthorization}>
          {WORK_AUTHORIZATION.map((w) => (
            <option key={w.value} value={w.value}>
              {w.label}
            </option>
          ))}
        </Select>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">
            Health and safety checks <span className="ml-1 font-normal text-ink-muted">optional, mostly for clinical roles</span>
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {HEALTH_REQUIREMENTS.map((h) => (
              <Checkbox key={h} name="healthRequirements" value={h} label={h} defaultChecked={initial.healthRequirements.includes(h)} />
            ))}
          </div>
        </fieldset>
      </div>

      <div className={section}>
        <h2 className="text-lg font-bold">Pay</h2>
        <div className="flex gap-5">
          {[["yes", "Paid"], ["no", "Unpaid"]].map(([v, l]) => (
            <label key={v} className="flex items-center gap-2 text-[15px] font-medium">
              <input type="radio" name="paid" value={v} checked={paid === v} onChange={() => setPaid(v as "yes" | "no")} className="accent-sky" /> {l}
            </label>
          ))}
        </div>
        {paid === "yes" ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Input name="stipendMin" label="From ($ per hour)" type="number" min={MIN_HOURLY_PAY} max={MAX_HOURLY_PAY} step="0.01" defaultValue={initial.stipendMin || ""} error={fe.stipendMin} />
            <Input name="stipendMax" label="To ($ per hour)" type="number" min={MIN_HOURLY_PAY} max={MAX_HOURLY_PAY} step="0.01" optional defaultValue={initial.stipendMax || ""} error={fe.stipendMax} />
          </div>
        ) : (
          <p className="rounded-field bg-marigold-soft px-3.5 py-2.5 text-sm text-[#6B1F0D]">Post unpaid roles only for academic credit or at a nonprofit. Unpaid internships at for-profit companies can break US wage law. Never ask applicants for payment.</p>
        )}
        {fe.paid && <p role="alert" className="text-sm text-rose">{fe.paid}</p>}
        <Checkbox name="academicCredit" label="Offers academic credit" description="A school has agreed to give credit for this role." defaultChecked={initial.academicCredit} />
        {paid === "yes" && (
          <Checkbox
            name="grantEligible"
            label="May qualify for New Jersey's internship grant"
            description="For college students and recent graduates paid as your own W-2 employees. You apply to the state yourself."
            defaultChecked={initial.grantEligible}
          />
        )}
        {paid === "yes" && (
          <p className="text-sm text-ink-muted">
            <a href={GRANT_RULES_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-sky underline">
              Read the state's grant rules
            </a>{" "}
            before you tick this. Staffing agencies can't apply.
          </p>
        )}
      </div>

      <div className={section}>
        <div>
          <h2 className="text-lg font-bold">Screening questions</h2>
          <p className="mt-1 text-sm text-ink-muted">Optional. Up to 10 questions applicants answer when they apply.</p>
        </div>
        {questions.map((q, i) => (
          <div key={i} className="flex gap-3 rounded-panel border border-line bg-paper-raised p-4">
            <GripVertical size={18} className="mt-3 shrink-0 text-ink-muted/50" aria-hidden />
            <div className="flex-1 space-y-3">
              <Input aria-label={`Question ${i + 1}`} value={q.prompt} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, prompt: e.target.value } : x)))} maxLength={300} placeholder="Why do you want this internship?" error={fe[`${i}.prompt`]} />
              <div className="flex flex-wrap items-center gap-5">
                <select aria-label="Answer type" value={q.kind} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, kind: e.target.value as Q["kind"] } : x)))} className="h-9 rounded-field border border-line bg-paper-raised px-2.5 text-sm">
                  <option value="long">Paragraph answer</option>
                  <option value="short">Short answer</option>
                  <option value="yesno">Yes / No</option>
                </select>
                <Checkbox label="Required" checked={q.required} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, required: e.target.checked } : x)))} />
              </div>
            </div>
            <button type="button" onClick={() => setQuestions(questions.filter((_, j) => j !== i))} aria-label="Remove question" className="self-start rounded-field p-1.5 text-ink-muted hover:bg-rose-soft hover:text-rose">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        {questions.length < 10 && (
          <Button variant="subtle" size="sm" onClick={() => setQuestions([...questions, { prompt: "", required: true, kind: "long" }])}>
            <Plus size={15} /> Add question
          </Button>
        )}
      </div>

      <div className="sticky bottom-0 -mx-4 space-y-3 border-t border-line bg-paper/95 px-4 py-4 backdrop-blur sm:mx-0 sm:px-0">
        <FormMessage state={state} />
        <div className="flex flex-wrap gap-3">
          {live ? (
            <SubmitButton name="intent" value="publish" pendingText="Saving…">
              Save changes
            </SubmitButton>
          ) : (
            <>
              <SubmitButton name="intent" value="publish" pendingText="Publishing…" disabled={!canPublish}>
                {status === "rejected" ? "Resubmit for review" : "Publish"}
              </SubmitButton>
              <SubmitButton name="intent" value="draft" variant="outline" pendingText="Saving…">
                Save draft
              </SubmitButton>
            </>
          )}
          {!canPublish && !live && <p className="self-center text-sm text-ink-muted">You can publish once your company is verified.</p>}
        </div>
      </div>
    </form>
  );
}
