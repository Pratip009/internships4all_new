"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BellPlus } from "lucide-react";
import { toast } from "sonner";
import { saveSearchAction } from "@/lib/actions/alerts";

export function SaveSearchButton({ signedIn = true }: { signedIn?: boolean }) {
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const params = new URLSearchParams(sp.toString());
  params.delete("page");
  params.delete("sort");
  const query = params.toString();
  if (!query) return null;
  const style = "inline-flex h-9 items-center gap-1.5 rounded-field border border-line bg-paper-raised px-3 text-sm font-semibold hover:border-sky disabled:opacity-60";
  if (!signedIn)
    return (
      <Link href={`/login?next=${encodeURIComponent(`/internships?${query}`)}`} className={style}>
        <BellPlus size={15} /> Sign in to get alerts
      </Link>
    );
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await saveSearchAction(query);
          if (r.error) toast.error(r.error);
          else toast.success(r.message ?? "Alert created.", { action: { label: "Manage", onClick: () => (window.location.href = "/student/alerts") } });
        })
      }
      className={style}
    >
      <BellPlus size={15} /> Alert me
    </button>
  );
}
