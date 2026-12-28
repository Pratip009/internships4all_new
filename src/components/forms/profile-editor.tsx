"use client";

import { fmtDate } from "@/lib/dates";
import { useActionState, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FileText, Plus, Trash2, Eye, Download } from "lucide-react";
import { saveProfileAction, removeResumeAction, type ProfileInput } from "@/lib/actions/student";
import { Input, Textarea, Checkbox } from "@/components/ui/field";
import { TagInput } from "@/components/ui/tag-input";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { FileUpload } from "@/components/ui/file-upload";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { useActionToast } from "@/components/ui/use-action-toast";

type Edu = ProfileInput["education"][number];
type Exp = ProfileInput["experience"][number];
type Proj = ProfileInput["projects"][number];
type Cert = ProfileInput["certifications"][number];

const yv = (v: unknown) => (v ?? "") as string | number;

const SKILL_SUGGESTIONS = ["JavaScript", "TypeScript", "React", "Node.js", "Python", "SQL", "Java", "C++", "Figma", "Excel", "Data analysis", "Machine learning", "Content writing", "SEO", "Social media", "Communication", "Canva", "Git"];

export function ProfileEditor({
  initial,
  user,
  resume,
  categories,
  locations,
}: {
  initial: ProfileInput;
  user: { id: string; name: string; image?: string | null };
  resume: { name: string; uploadedAt?: string } | null;
  categories: string[];
  locations: string[];
}) {
  const [p, setP] = useState<ProfileInput>(initial);
  const [photo, setPhoto] = useState(user.image ?? "");
  const [resumeFile, setResumeFile] = useState(resume);
  const [dirty, setDirty] = useState(false);
  const [state, action] = useActionState(saveProfileAction, {});
  useActionToast(state);
  const router = useRouter();
  const fe = state.fieldErrors ?? {};

  const set = <K extends keyof ProfileInput>(k: K, v: ProfileInput[K]) => {
    setP((prev) => ({ ...prev, [k]: v }));
    setDirty(true);
  };
  const setLink = (k: "linkedin" | "github" | "portfolio", v: string) => set("links", { ...p.links, [k]: v });

  return (
    <form
      action={(fd) => {
        fd.set("payload", JSON.stringify(p));
        setDirty(false);
        return action(fd);
      }}
      className="space-y-5 pb-28"
    >
      <Block id="photo" title="Photo and basics">
        <div className="flex items-center gap-5">
          <Avatar src={photo} name={user.name} size={88} />
          <div className="space-y-2">
            <FileUpload
              kind="avatar"
              accept="image/png,image/jpeg,image/webp"
              maxMb={3}
              label={photo ? "Change photo" : "Upload photo"}
              onUploaded={(f) => {
                setPhoto(f.url);
                router.refresh();
              }}
            />
            <p className="text-sm text-ink-muted">A clear, friendly headshot. JPG, PNG or WebP up to 3 MB.</p>
          </div>
        </div>
        <div id="headline" className="grid gap-5 sm:grid-cols-2">
          <Input label="Headline" value={p.headline} onChange={(e) => set("headline", e.target.value)} maxLength={140} placeholder="Final-year CS student who loves building web apps" wrapperClassName="sm:col-span-2" error={fe.headline} />
          <Input id="contact" label="Phone" type="tel" value={p.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(201) 555-0100" error={fe.phone} hint="Only shared with companies you apply to." />
          <Input label="Location" value={p.location} onChange={(e) => set("location", e.target.value)} placeholder="Jersey City, NJ" list="loc-list" error={fe.location} />
          <datalist id="loc-list">
            {locations.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
        </div>
        <Textarea id="about" label="About you" rows={5} value={p.about} onChange={(e) => set("about", e.target.value)} maxLength={2000} hint={`${p.about?.length ?? 0}/2000 — what you're great at and what you want to learn.`} error={fe.about} />
      </Block>

      <Block id="resume" title="Resume" description="PDF up to 5 MB. Used by default when you apply.">
        {resumeFile ? (
          <div className="flex flex-wrap items-center gap-4 rounded-panel border border-line bg-paper-raised p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-rose-soft text-rose">
              <FileText size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{resumeFile.name}</p>
              {resumeFile.uploadedAt && <p className="text-sm text-ink-muted">Uploaded {fmtDate(resumeFile.uploadedAt)}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={`/api/files/resume?student=${user.id}`} target="_blank" rel="noopener" className="inline-flex h-8 items-center gap-1.5 rounded-field border border-line px-3 text-sm font-semibold hover:border-sky">
                <Eye size={15} /> Preview
              </a>
              <a href={`/api/files/resume?student=${user.id}&download=1`} className="inline-flex h-8 items-center gap-1.5 rounded-field border border-line px-3 text-sm font-semibold hover:border-sky">
                <Download size={15} /> Download
              </a>
              <FileUpload kind="resume" accept="application/pdf" maxMb={5} label="Replace" onUploaded={(f) => { setResumeFile({ name: f.name, uploadedAt: new Date().toISOString() }); router.refresh(); }} />
              <ConfirmAction
                action={async () => {
                  const r = await removeResumeAction();
                  if (r.ok) setResumeFile(null);
                  return r;
                }}
                variant="ghost"
                confirm={{ title: "Remove resume?", body: "Applications you've already sent keep their copy.", confirmLabel: "Remove", danger: true }}
              >
                <Trash2 size={15} />
              </ConfirmAction>
            </div>
          </div>
        ) : (
          <FileUpload kind="resume" accept="application/pdf" maxMb={5} onUploaded={(f) => { setResumeFile({ name: f.name, uploadedAt: new Date().toISOString() }); router.refresh(); }}>
            <span className="flex flex-col items-center gap-2 rounded-panel border-2 border-dashed border-line bg-paper-raised px-6 py-10 text-center hover:border-sky">
              <FileText size={28} className="text-ink-muted" />
              <span className="font-semibold">Upload your resume</span>
              <span className="text-sm text-ink-muted">PDF, up to 5 MB</span>
            </span>
          </FileUpload>
        )}
      </Block>

      <Block id="skills" title="Skills" description="Add at least 3. These power your recommendations and alerts.">
        <TagInput value={p.skills} onChange={(v) => set("skills", v)} suggestions={SKILL_SUGGESTIONS} max={40} placeholder="Type a skill and press Enter" invalid={!!fe.skills} />
        {fe.skills && <p className="text-sm text-rose">{fe.skills}</p>}
      </Block>

      <Block id="education" title="Education">
        <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
          <Input label="Current college or university" value={p.college} onChange={(e) => set("college", e.target.value)} maxLength={160} />
          <Input label="Graduation year" type="number" min={1990} max={2100} value={yv(p.graduationYear)} onChange={(e) => set("graduationYear", (e.target.value ? Number(e.target.value) : "") as never)} error={fe.graduationYear} />
        </div>
        <ListEditor<Edu>
          items={p.education}
          onChange={(v) => set("education", v)}
          empty={{ institution: "", degree: "", field: "", startYear: undefined, endYear: undefined, grade: "" }}
          addLabel="Add education"
          errors={fe}
          path="education"
          render={(e, up, err) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Institution" value={e.institution} onChange={(x) => up({ institution: x.target.value })} error={err("institution")} />
              <Input label="Degree" value={e.degree} onChange={(x) => up({ degree: x.target.value })} placeholder="Medical Assistant certificate, AAS, BS…" error={err("degree")} />
              <Input label="Field of study" optional value={e.field} onChange={(x) => up({ field: x.target.value })} />
              <Input label="Grade" optional value={e.grade} onChange={(x) => up({ grade: x.target.value })} placeholder="3.6 GPA" />
              <Input label="Start year" type="number" optional value={yv(e.startYear)} onChange={(x) => up({ startYear: (x.target.value ? Number(x.target.value) : undefined) as never })} />
              <Input label="End year" type="number" optional value={yv(e.endYear)} onChange={(x) => up({ endYear: (x.target.value ? Number(x.target.value) : undefined) as never })} />
            </div>
          )}
        />
      </Block>

      <Block id="experience" title="Work experience" description="Internships, part-time jobs, freelance or volunteering all count.">
        <ListEditor<Exp>
          items={p.experience}
          onChange={(v) => set("experience", v)}
          empty={{ title: "", company: "", startDate: "", endDate: "", current: false, description: "" }}
          addLabel="Add experience"
          errors={fe}
          path="experience"
          render={(e, up, err) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Role" value={e.title} onChange={(x) => up({ title: x.target.value })} error={err("title")} />
              <Input label="Organisation" value={e.company} onChange={(x) => up({ company: x.target.value })} error={err("company")} />
              <Input label="Start" type="month" value={e.startDate} onChange={(x) => up({ startDate: x.target.value })} />
              <Input label="End" type="month" value={e.endDate} onChange={(x) => up({ endDate: x.target.value })} disabled={e.current} />
              <Checkbox label="I currently work here" checked={!!e.current} onChange={(x) => up({ current: x.target.checked, endDate: x.target.checked ? "" : e.endDate })} className="sm:col-span-2" />
              <Textarea label="What you did" optional rows={3} value={e.description} onChange={(x) => up({ description: x.target.value })} maxLength={1500} wrapperClassName="sm:col-span-2" />
            </div>
          )}
        />
      </Block>

      <Block id="projects" title="Projects" description="Show what you've built. Links to live demos or code help a lot.">
        <ListEditor<Proj>
          items={p.projects}
          onChange={(v) => set("projects", v)}
          empty={{ title: "", link: "", description: "" }}
          addLabel="Add project"
          errors={fe}
          path="projects"
          render={(e, up, err) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Project name" value={e.title} onChange={(x) => up({ title: x.target.value })} error={err("title")} />
              <Input label="Link" optional type="url" value={e.link} onChange={(x) => up({ link: x.target.value })} placeholder="https://" error={err("link")} />
              <Textarea label="Description" optional rows={3} value={e.description} onChange={(x) => up({ description: x.target.value })} maxLength={1500} wrapperClassName="sm:col-span-2" />
            </div>
          )}
        />
      </Block>

      <Block id="certifications" title="Certifications">
        <ListEditor<Cert>
          items={p.certifications}
          onChange={(v) => set("certifications", v)}
          empty={{ name: "", issuer: "", year: undefined, link: "" }}
          addLabel="Add certification"
          errors={fe}
          path="certifications"
          render={(e, up, err) => (
            <div className="grid gap-4 sm:grid-cols-[2fr_1.5fr_1fr]">
              <Input label="Name" value={e.name} onChange={(x) => up({ name: x.target.value })} error={err("name")} />
              <Input label="Issued by" optional value={e.issuer} onChange={(x) => up({ issuer: x.target.value })} />
              <Input label="Year" type="number" optional value={yv(e.year)} onChange={(x) => up({ year: (x.target.value ? Number(x.target.value) : undefined) as never })} />
              <Input label="Credential link" optional type="url" value={e.link} onChange={(x) => up({ link: x.target.value })} wrapperClassName="sm:col-span-3" error={err("link")} />
            </div>
          )}
        />
      </Block>

      <Block id="achievements" title="Achievements" description="Hackathon wins, scholarships, rankings, leadership roles.">
        <TagInput value={p.achievements ?? []} onChange={(v) => set("achievements", v)} max={20} placeholder="e.g. Dean's List 2026" />
      </Block>

      <Block id="links" title="Links">
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="LinkedIn" type="url" value={p.links.linkedin} onChange={(e) => setLink("linkedin", e.target.value)} placeholder="https://linkedin.com/in/…" error={fe["links.linkedin"]} />
          <Input label="GitHub" type="url" value={p.links.github} onChange={(e) => setLink("github", e.target.value)} placeholder="https://github.com/…" error={fe["links.github"]} />
          <Input label="Portfolio" type="url" value={p.links.portfolio} onChange={(e) => setLink("portfolio", e.target.value)} placeholder="https://" error={fe["links.portfolio"]} />
        </div>
      </Block>

      <Block id="preferences" title="Internship preferences" description="We use these for recommendations and new-listing alerts.">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Work mode</legend>
          <div className="flex flex-wrap gap-5">
            {(["remote", "onsite", "hybrid"] as const).map((m) => (
              <Checkbox
                key={m}
                label={m === "onsite" ? "On-site" : m[0]!.toUpperCase() + m.slice(1)}
                checked={p.preferences.workModes?.includes(m) ?? false}
                onChange={(e) => set("preferences", { ...p.preferences, workModes: e.target.checked ? [...(p.preferences.workModes ?? []), m] : (p.preferences.workModes ?? []).filter((x) => x !== m) })}
              />
            ))}
          </div>
        </fieldset>
        <div>
          <p className="mb-2 text-sm font-semibold">Preferred cities</p>
          <TagInput value={p.preferences.locations} onChange={(v) => set("preferences", { ...p.preferences, locations: v })} suggestions={locations} max={10} placeholder="Add a city" />
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">Fields you're interested in</p>
          <TagInput value={p.preferences.categories} onChange={(v) => set("preferences", { ...p.preferences, categories: v })} suggestions={categories} max={10} placeholder="Pick from the suggestions" />
        </div>
      </Block>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-4 px-4 py-3 sm:px-6">
          <span className="text-sm text-ink-muted" aria-live="polite">
            {state.error ? <span className="text-rose">{state.error}</span> : dirty ? "Unsaved changes" : state.ok ? "All changes saved" : ""}
          </span>
          <SubmitButton pendingText="Saving…">Save profile</SubmitButton>
        </div>
      </div>
    </form>
  );
}

function Block({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-5 rounded-panel border border-line bg-paper-raised p-5 sm:p-7">
      <div>
        <h2 className="text-[19px] font-bold tracking-[-0.01em]">{title}</h2>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function ListEditor<T extends object>({
  items,
  onChange,
  empty,
  addLabel,
  render,
  errors,
  path,
}: {
  items: T[];
  onChange: (v: T[]) => void;
  empty: T;
  addLabel: string;
  render: (item: T, update: (patch: Partial<T>) => void, err: (field: string) => string | undefined) => ReactNode;
  errors: Record<string, string>;
  path: string;
}) {
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="relative rounded-panel border border-line bg-paper-raised p-5">
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="absolute right-3 top-3 rounded-field p-1.5 text-ink-muted hover:bg-rose-soft hover:text-rose" aria-label="Remove">
            <Trash2 size={16} />
          </button>
          <div className="pr-8">{render(item, (patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it))), (f) => errors[`${path}.${i}.${f}`])}</div>
        </div>
      ))}
      <Button variant="subtle" size="sm" onClick={() => onChange([...items, { ...empty }])}>
        <Plus size={15} /> {addLabel}
      </Button>
    </div>
  );
}
