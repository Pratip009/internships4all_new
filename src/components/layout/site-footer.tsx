import Link from "next/link";
import { WRAP } from "@/components/site/blocks";
import { Brand } from "./brand";

const cols = [
  { title: "Applicants", links: [["Find internships", "/internships"], ["Companies hiring", "/companies"], ["Career guides", "/blog"], ["Post your resume", "/register?role=student"]] },
  { title: "Employers", links: [["Why hire here", "/for-employers"], ["Post an internship", "/register?role=employer"], ["Employer sign in", "/login"]] },
  { title: "Company", links: [["About us", "/p/about"], ["Contact", "/p/contact"], ["FAQ", "/faq"], ["Español", "/es"]] },
  { title: "Legal", links: [["Privacy policy", "/p/privacy"], ["Terms and conditions", "/p/terms"]] },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink pb-7 pt-16 text-[#C9D1E5]">
      <div className={WRAP}>
        <div className="grid grid-cols-2 gap-7 min-[900px]:grid-cols-[1.5fr_repeat(4,1fr)]">
          <div className="col-span-2 space-y-3 min-[900px]:col-span-1">
            <Brand light />
            <p className="max-w-xs">Internships with real pay, real mentors and a clear answer on every application.</p>
            <p className="text-sm">
              A{" "}
              <a href="https://www.bhilearning.com/" target="_blank" rel="noopener" className="font-semibold text-white underline">
                BHI Learning
              </a>{" "}
              company · Jersey City, New Jersey
            </p>
          </div>
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="mb-3 text-[15px] font-extrabold text-white">{c.title}</h2>
              <ul>
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href!} className="block py-[5px] text-[15px] hover:text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-11 border-t border-[#222C45] pt-5 text-sm">© {new Date().getFullYear()} Internships4All. We never charge applicants to apply.</p>
      </div>
    </footer>
  );
}
