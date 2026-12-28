"use server";

import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { SavedSearch } from "@/lib/models";
import { ActionError, actionUser } from "@/lib/session";
import type { ActionState } from "@/lib/validation";
import { jobTypeLabel } from "@/lib/constants";
import { safe } from "./_safe";

const KEYS = ["q", "location", "mode", "pay", "minStipend", "duration", "category", "industry", "level", "company", "type"];

function describe(p: URLSearchParams) {
  const parts = [p.get("q") && `“${p.get("q")}”`, ...p.getAll("category"), p.get("location"), ...p.getAll("mode").map((m) => (m === "onsite" ? "On-site" : m[0]!.toUpperCase() + m.slice(1))), p.get("pay") === "paid" && "Paid", ...p.getAll("type").map(jobTypeLabel), p.get("pay") === "credit" && "School credit", p.get("minStipend") && `$${p.get("minStipend")}+/hour`].filter(Boolean);
  return (parts.join(" · ") || "All internships").slice(0, 120);
}

export async function saveSearchAction(query: string): Promise<ActionState> {
  return safe(async () => {
    const me = await actionUser("student");
    const src = new URLSearchParams(query.slice(0, 1000));
    const clean = new URLSearchParams();
    for (const k of KEYS) for (const v of src.getAll(k)) if (v) clean.append(k, v.slice(0, 80));
    clean.sort();
    if (![...clean.keys()].length) throw new ActionError("Search or pick a filter first.");
    if ((await SavedSearch.countDocuments({ user: me.id })) >= 10) throw new ActionError("You can have up to 10 alerts. Delete one first.");
    const qs = clean.toString();
    if (await SavedSearch.exists({ user: me.id, query: qs })) return { ok: true, message: "You already have an alert for this search." };
    await SavedSearch.create({ user: me.id, query: qs, name: describe(clean), lastSentAt: new Date() });
    revalidatePath("/student/alerts");
    return { ok: true, message: "Alert created. We'll email you new matches daily." };
  });
}

export async function deleteSavedSearchAction(id: string): Promise<ActionState> {
  return safe(async () => {
    const me = await actionUser("student");
    if (!isValidObjectId(id)) throw new ActionError("Alert not found.");
    await SavedSearch.deleteOne({ _id: id, user: me.id });
    revalidatePath("/student/alerts");
    return { ok: true, message: "Alert deleted." };
  });
}
