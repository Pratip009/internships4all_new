"use client";

import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { Button } from "./button";

export type UploadedFile = { url: string; publicId: string; name: string; bytes: number };

/** Posts a file to /api/upload. The server re-checks size, type and permissions. */
export function FileUpload({
  kind,
  purpose,
  accept,
  maxMb,
  onUploaded,
  label = "Upload",
  variant = "outline",
  children,
}: {
  kind: "avatar" | "resume" | "logo" | "content";
  purpose?: "profile" | "application";
  accept: string;
  maxMb: number;
  onUploaded: (f: UploadedFile) => void;
  label?: string;
  variant?: "outline" | "primary" | "dark" | "subtle";
  children?: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const upload = async (file: File) => {
    if (file.size > maxMb * 1024 * 1024) return toast.error(`Files must be ${maxMb} MB or smaller.`);
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("kind", kind);
      if (purpose) fd.set("purpose", purpose);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Upload failed.");
      onUploaded(json);
      toast.success("Uploaded.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <>
      <input ref={input} type="file" aria-hidden aria-label="Choose a file" accept={accept} className="sr-only" tabIndex={-1} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      {children ? (
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className="relative block w-full text-left disabled:opacity-60">
          {children}
          {busy && (
            <span className="absolute inset-0 flex items-center justify-center rounded-[inherit] bg-paper-raised/70">
              <Loader2 className="animate-spin" />
            </span>
          )}
        </button>
      ) : (
        <Button variant={variant} size="sm" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
          {busy ? "Uploading…" : label}
        </Button>
      )}
    </>
  );
}
