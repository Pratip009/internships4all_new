"use client";

import { useActionState, useState, useTransition } from "react";
import { FileText, Upload, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { draftCoverLetterAction } from "@/lib/actions/ai";
import { Button } from "@/components/ui/button";
import { applyAction } from "@/lib/actions/student";
import { Textarea, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage } from "@/components/ui/form-message";
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload";
import { useActionToast } from "@/components/ui/use-action-toast";
import { cn } from "@/lib/utils";
import { MAX_RESUME_BYTES } from "@/lib/constants";

type Question = { _id: string; prompt: string; required: boolean; kind: "short" | "long" | "yesno" };

export function ApplyForm({
  internshipId,
  profileResume,
  questions,
  studentId,
  aiEnabled = false,
}: {
  internshipId: string;
  profileResume: { name: string } | null;
  questions: Question[];
  studentId: string;
  aiEnabled?: boolean;
}) {
  const [state, action] = useActionState(applyAction.bind(null, internshipId), {});
  useActionToast(state, { error: true, success: false });
  const [choice, setChoice] = useState<"profile" | "custom">(profileResume ? "profile" : "custom");
  const [custom, setCustom] = useState<UploadedFile | null>(null);
  const [cover, setCover] = useState("");
  const fe = state.fieldErrors ?? {};
  const [drafting, startDraft] = useTransition();
  const draftCover = () =>
    startDraft(async () => {
      const r = await draftCoverLetterAction(internshipId);
      if (!r.ok) return void toast.error(r.error);
      setCover(r.data);
      toast.success("Draft ready — make it sound like you before sending.");
    });

  const option = (active: boolean) => cn("flex cursor-pointer items-start gap-3 rounded-panel border p-4 transition-colors", active ? "border-sky bg-sky-soft ring-1 ring-sky" : "border-line hover:border-sky");

  return (
    <form action={action} className="space-y-10">
      <fieldset>
        <legend className="text-[19px] font-bold tracking-[-0.01em]">Resume</legend>
        <p className="mt-1 text-sm text-ink-muted">PDF only, up to {MAX_RESUME_BYTES / 1024 / 1024} MB.</p>
        <input type="hidden" name="resumeChoice" value={choice} />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className={cn(option(choice === "profile"), !profileResume && "pointer-events-none opacity-50")}>
            <input type="radio" name="_rc" className="mt-1 accent-sky" checked={choice === "profile"} onChange={() => setChoice("profile")} disabled={!profileResume} />
            <span className="min-w-0">
              <span className="block font-semibold">Use my profile resume</span>
              <span className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-ink-muted">
                <FileText size={14} />
                {profileResume ? profileResume.name : "No resume on your profile yet"}
              </span>
              {profileResume && (
                <a href={`/api/files/resume?student=${studentId}`} target="_blank" rel="noopener" className="mt-1 inline-block text-sm font-medium text-sky hover:underline">
                  Preview
                </a>
              )}
            </span>
          </label>
          <label className={option(choice === "custom")}>
            <input type="radio" name="_rc" className="mt-1 accent-sky" checked={choice === "custom"} onChange={() => setChoice("custom")} />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">Upload one for this role</span>
              <span className="mt-0.5 block text-sm text-ink-muted">{custom ? custom.name : "Tailor your resume to this internship"}</span>
              {choice === "custom" && (
                <span className="mt-2 block">
                  <FileUpload kind="resume" purpose="application" accept="application/pdf" maxMb={5} onUploaded={setCustom} label={custom ? "Replace PDF" : "Choose PDF"} />
                </span>
              )}
            </span>
          </label>
        </div>
        {custom && (
          <>
            <input type="hidden" name="customResumePublicId" value={custom.publicId} />
            <input type="hidden" name="customResumeUrl" value={custom.url} />
            <input type="hidden" name="customResumeName" value={custom.name} />
          </>
        )}
        {fe.resume && <p className="mt-2 text-sm text-rose">{fe.resume}</p>}
      </fieldset>

      <fieldset>
        <legend className="text-[19px] font-bold tracking-[-0.01em]">Cover letter</legend>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-muted">Why this role, and why you? Three or four specific sentences beat a page of generalities.</p>
          {aiEnabled && (
            <Button variant="subtle" size="sm" onClick={draftCover} disabled={drafting}>
              {drafting ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} {drafting ? "Writing…" : cover ? "Redraft with AI" : "Draft with AI"}
            </Button>
          )}
        </div>
        <Textarea
          name="coverLetter"
          rows={7}
          maxLength={4000}
          value={cover}
          onChange={(e) => setCover(e.target.value)}
          className="mt-4"
          placeholder="I'm excited about this role because…"
          aria-label="Cover letter"
        />
        <p className="mt-1 text-right text-xs text-ink-muted">{cover.length} / 4000</p>
      </fieldset>

      {questions.length > 0 && (
        <fieldset className="space-y-6">
          <legend className="text-[19px] font-bold tracking-[-0.01em]">Questions from the employer</legend>
          {questions.map((q) =>
            q.kind === "yesno" ? (
              <div key={q._id}>
                <p className="text-[15px] font-semibold">
                  {q.prompt} {!q.required && <span className="font-normal text-ink-muted">optional</span>}
                </p>
                <div className="mt-2 flex gap-4">
                  {["Yes", "No"].map((v) => (
                    <label key={v} className="flex items-center gap-2 text-[15px]">
                      <input type="radio" name={`q_${q._id}`} value={v} required={q.required} className="accent-sky" /> {v}
                    </label>
                  ))}
                </div>
                {fe[`q_${q._id}`] && <p className="mt-1 text-sm text-rose">{fe[`q_${q._id}`]}</p>}
              </div>
            ) : q.kind === "short" ? (
              <Input key={q._id} name={`q_${q._id}`} label={q.prompt} optional={!q.required} required={q.required} maxLength={300} error={fe[`q_${q._id}`]} />
            ) : (
              <Textarea key={q._id} name={`q_${q._id}`} label={q.prompt} optional={!q.required} required={q.required} rows={4} maxLength={3000} error={fe[`q_${q._id}`]} />
            ),
          )}
        </fieldset>
      )}

      <div className="space-y-4 border-t border-line pt-6">
        <FormMessage state={state.error ? state : undefined} />
        <div className="flex flex-wrap items-center gap-4">
          <SubmitButton size="lg" pendingText="Sending application…" disabled={choice === "custom" && !custom}>
            <Upload size={18} /> Submit application
          </SubmitButton>
          <p className="text-sm text-ink-muted">You can track and withdraw this application from your dashboard.</p>
        </div>
      </div>
    </form>
  );
}
