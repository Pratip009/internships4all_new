import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { Brand } from "./brand";
import { UserMenu } from "./user-menu";
import { NotificationBell } from "./notification-bell";
import { MobileNav } from "./mobile-nav";
import { ButtonLink } from "@/components/ui/button";
import { NavLinks } from "./nav-links";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const links = [
    { href: "/internships", label: "Find internships" },
    ...(user?.role === "employer" ? [{ href: "/employer/internships/new", label: "Post an internship" }] : !user ? [{ href: "/for-employers", label: "For employers" }] : []),
    { href: "/companies", label: "Companies" },
    { href: "/blog", label: "Career guides" },
    { href: "/p/about", label: "About" },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center gap-4 px-5">
        <Brand />
        <NavLinks links={links} />
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <Link href="/dashboard" className="hidden rounded-field px-3 py-2 text-[15px] font-semibold text-ink hover:bg-paper-sunk sm:block">
                Dashboard
              </Link>
              <NotificationBell />
              <UserMenu name={user.name} email={user.email} image={user.image} role={user.role ?? null} />
            </>
          ) : (
            <>
              <Link href="/login" className="hidden rounded-field px-3 py-2 text-[15px] font-semibold text-ink hover:bg-paper-sunk lg:block">
                Sign in
              </Link>
              <ButtonLink href="/register?role=employer" variant="outline" className="hidden xl:inline-flex">
                Post a job
              </ButtonLink>
              <ButtonLink href="/register?role=student" variant="accent" className="hidden sm:inline-flex">
                Post your resume
              </ButtonLink>
            </>
          )}
          <MobileNav links={links} signedIn={!!user} />
        </div>
      </div>
    </header>
  );
}
