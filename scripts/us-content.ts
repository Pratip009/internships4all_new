import { readFileSync } from "node:fs";
import { join } from "node:path";

export const ABOUT = {
  slug: "about",
  title: "About us",
  body: `Internships4All is a local marketplace for internships, externships and first jobs in Jersey City, Hudson County and Newark, New Jersey. Employers post roles, applicants post resumes, and both sides can see where each application stands.

We are a [BHI Learning](https://www.bhilearning.com/) company. BHI Learning is the student portal of Bright Horizon Institute, which has trained healthcare workers near Journal Square since 2009. That is why healthcare externships come first here, but every field and every kind of applicant is welcome: college students, career changers, trainees from any school and people returning to work.`,
};

export function contactPage(email?: string, phone?: string) {
  return {
    slug: "contact",
    title: "Contact",
    body: `Questions, feedback or a problem with a listing? Email us at **${email || "support@yourdomain.com"}** and we'll reply within two business days.
${phone ? `\nPhone: **${phone}**\n` : ""}
## Visit us

591 Summit Avenue, Jersey City, New Jersey (near Journal Square)

To report a listing, use the *Report* link on its page.`,
  };
}

const TITLES = { privacy: "Privacy policy", terms: "Terms & conditions" } as const;

export function legalPage(slug: keyof typeof TITLES, { draft }: { draft: boolean }) {
  const body = readFileSync(join(__dirname, "legal", `${slug}.md`), "utf8").trim();
  return { slug, title: TITLES[slug], body: draft ? `_Replace this placeholder: this is a draft and has not been reviewed by a lawyer._\n\n${body}` : body };
}

/** Questions from the original site, reworded: [old question, new question]. Answers stay as they are. */
export const FAQ_RENAMES = [["Is it free for students?", "Is it free for applicants?"]] as const;

export const FAQS = [
  { question: "Is it free for applicants?", answer: "Yes. Applying is always free, and companies are not allowed to ask you for money.", audience: "student", order: 0 },
  { question: "How do I know a company is real?", answer: "Our team verifies every company before it can publish. Look for the blue check next to the company name.", audience: "student", order: 1 },
  { question: "Can I use a different resume for each application?", answer: "Yes. When you apply, you can upload a tailored PDF for that role.", audience: "student", order: 2 },
  { question: "How long does company verification take?", answer: "Usually one business day. You can draft listings while you wait.", audience: "employer", order: 3 },
  { question: "What does it cost to post?", answer: "Your first role is free.", audience: "employer", order: 4 },
  { question: "Who can apply?", answer: "Anyone looking for experience: college students, recent graduates, career changers and trainees from BHI or any other school.", audience: "student", order: 5 },
  { question: "What is an externship?", answer: "A supervised placement that is part of a training program, such as clinical hours for a medical assistant. Many are for school credit rather than pay, and each listing says which.", audience: "student", order: 6 },
  { question: "Which areas do you cover?", answer: "Jersey City first, then the rest of Hudson County and Newark. Remote roles are welcome too.", audience: "employer", order: 7 },
  { question: "Can I get help paying an intern?", answer: "New Jersey's Career Accelerator Internship Grant Program has offered employers up to $4,000 per eligible paid intern. Employers apply to the state directly, so check the current rules on the state's website.", audience: "employer", order: 8 },
];
