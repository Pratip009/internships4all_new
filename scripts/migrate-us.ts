/**
 * Moves an existing database from the India setup to New Jersey. See "Moving an existing database to the US" in README.md.
 * npm run migrate:us                     → shows what would change
 * npm run migrate:us -- --apply          → saves a backup file, then makes the changes
 * npm run migrate:us -- --apply --legal  → also publishes scripts/legal/*.md
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { writeFileSync } from "node:fs";
import mongoose from "mongoose";
import { Faq, Internship, Page, Settings, Taxonomy } from "../src/lib/models";
import { DEFAULT_TAXONOMY } from "../src/lib/taxonomy-defaults";
import { ABOUT, FAQS, FAQ_RENAMES, contactPage, legalPage } from "./us-content";

const APPLY = process.argv.includes("--apply");
const LEGAL = process.argv.includes("--legal");
const INDIAN_CITIES = ["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Pune", "Chennai", "Kolkata", "Ahmedabad", "Jaipur", "Kochi"];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI missing (.env.local)");
  const email = process.env.SUPPORT_EMAIL?.trim();

  const legal = LEGAL ? [legalPage("privacy", { draft: false }), legalPage("terms", { draft: false })] : [];
  for (const p of legal) {
    const blanks = p.body.match(/\[[A-Z][^\]]*\](?!\()/g);
    if (blanks) throw new Error(`scripts/legal/${p.slug}.md still has blanks to fill in: ${[...new Set(blanks)].join(", ")}`);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log(`Database: ${mongoose.connection.name}\n`);
  const steps: { say: string; run: () => Promise<unknown> }[] = [];

  // Cities and fields
  const cities = await Taxonomy.find({ kind: "location", name: { $in: INDIAN_CITIES }, active: true }).lean();
  if (cities.length) steps.push({ say: `Switch off ${cities.length} Indian cities`, run: () => Taxonomy.updateMany({ _id: { $in: cities.map((c) => c._id) } }, { active: false }) });
  for (const kind of ["location", "category", "industry"] as const) {
    const names = DEFAULT_TAXONOMY[kind];
    const have = new Map((await Taxonomy.find({ kind }).lean()).map((t) => [t.slug, t]));
    const missing = names.filter((n) => !have.has(slug(n)));
    if (missing.length) steps.push({ say: `Add ${kind}: ${missing.join("; ")}`, run: () => Taxonomy.insertMany(missing.map((name) => ({ kind, name, slug: slug(name), order: names.indexOf(name as never) }))) });
    const moved = names.filter((n, i) => have.has(slug(n)) && have.get(slug(n))!.order !== i);
    if (moved.length)
      steps.push({ say: `Reorder ${kind} (${moved.length} moved)`, run: () => Promise.all(moved.map((n) => Taxonomy.updateOne({ kind, slug: slug(n) }, { order: names.indexOf(n as never) }))) });
  }

  // Pages: replace only the original placeholder text
  const page = async (p: { slug: string; title: string; body: string }, ...originals: string[]) => {
    const cur = await Page.findOne({ slug: p.slug }).lean();
    if (cur && (cur.body === p.body || !originals.some((o) => cur.body.includes(o)))) return void (cur.body !== p.body && console.log(`- Left alone: /p/${p.slug} (already rewritten)`));
    steps.push({ say: `Rewrite page /p/${p.slug}`, run: () => Page.updateOne({ slug: p.slug }, { $set: p }, { upsert: true }) });
  };
  await page(ABOUT, "students across India", "## Internships and externships close to home");
  if (email) await page(contactPage(email, process.env.SUPPORT_PHONE?.trim()), "support@yourdomain.com");
  else console.log("- Skipped: Contact page. Set SUPPORT_EMAIL first.");
  for (const p of legal) await page(p, "Replace this placeholder");
  if (!LEGAL) console.log("- Skipped: privacy policy and terms. Run with --legal after a lawyer has reviewed them.");

  // FAQs: reword and add, never overwrite answers
  for (const [from, to] of FAQ_RENAMES)
    if ((await Faq.exists({ question: from })) && !(await Faq.exists({ question: to }))) steps.push({ say: `Reword FAQ: "${from}" to "${to}"`, run: () => Faq.updateOne({ question: from }, { question: to }) });
  const asked = new Set((await Faq.find().select("question").lean()).map((f) => FAQ_RENAMES.find(([from]) => from === f.question)?.[1] ?? f.question));
  const newFaqs = FAQS.filter((f) => !asked.has(f.question));
  if (newFaqs.length) steps.push({ say: `Add ${newFaqs.length} FAQs: ${newFaqs.map((f) => f.question).join(" ")}`, run: () => Faq.insertMany(newFaqs) });

  const settings = await Settings.findOne({ key: "global" }).lean();
  if (email && !settings?.supportEmail) steps.push({ say: `Set the support email to ${email}`, run: () => Settings.updateOne({ key: "global" }, { supportEmail: email }, { upsert: true }) });

  // Listings with rupee pay
  const old = await Internship.find({ status: { $in: ["published", "pending"] }, "stipend.paid": true, "stipend.period": { $ne: "hour" } }).lean();
  if (old.length)
    steps.push({ say: `Move ${old.length} listing(s) with rupee pay back to draft: ${old.map((i) => i.title).join("; ")}`, run: () => Internship.updateMany({ _id: { $in: old.map((i) => i._id) } }, { status: "draft" }) });

  console.log(steps.length ? steps.map((s) => `• ${s.say}`).join("\n") : "Nothing to change.");
  if (steps.length && !APPLY) console.log("\nNothing was changed. Run again with --apply to make these changes.");
  if (steps.length && APPLY) {
    const file = `us-migration-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
    writeFileSync(file, JSON.stringify({ taxonomy: await Taxonomy.find().lean(), pages: await Page.find().lean(), faqs: await Faq.find().lean(), settings, listings: old }, null, 2));
    console.log(`\nBackup saved: ${file}`);
    for (const s of steps) await s.run();
    console.log("Done.");
  }
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
