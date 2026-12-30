import type { IllustrationName } from "@/components/ui/illustration";

/** First match wins, so the more specific topics come first. */
const TOPICS: [RegExp, IllustrationName][] = [
  [/\b(resumes?|résumés?|cv|cover letters?|portfolios?)\b/i, "cover-resume"],
  [/\binterview/i, "cover-interview"],
  [/\b(commut\w*|path|light rail|bus)\b/i, "cover-commute"],
  [/\b(wages?|grants?)\b/i, "grant"],
  [/\b(offers?|salary|pay|paid|negotiat\w*|hired)\b/i, "cover-offer"],
  [/\b(health\w*|medical|clinic\w*|phlebotom\w*|patients?|ekg|externships?|nurs\w*)\b/i, "cover-healthcare"],
  [/\b(search\w*|find\w*|apply\w*|applications?|listings?)\b/i, "cover-search"],
];

/** The drawing to show when an article has no cover photo of its own. The title counts before the tags. */
export function postCover(post: { title?: string | null; tags?: string[] | null }): IllustrationName {
  for (const text of [post.title ?? "", (post.tags ?? []).join(" ")]) {
    const hit = TOPICS.find(([re]) => re.test(text));
    if (hit) return hit[1];
  }
  return "cover-guide";
}
