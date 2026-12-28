import { Brand } from "@/components/layout/brand";
import { Photo } from "@/components/site/photo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen min-[860px]:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Brand />
        <main id="main" className="flex flex-1 items-center py-10">
          <div className="mx-auto w-full max-w-[420px]">{children}</div>
        </main>
      </div>
      <aside className="relative hidden overflow-hidden min-[860px]:block">
        <Photo name="students-laptop" alt="Group of students looking at a laptop together in a lecture hall" sizes="50vw" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgba(11,18,32,.85),rgba(11,18,32,0)_60%)]" />
        <div className="absolute inset-x-8 bottom-8 text-white">
          <p className="mb-2 text-2xl font-bold leading-tight">Know where every application stands.</p>
          <p>Verified companies. Pay shown up front. Never a fee to apply.</p>
        </div>
      </aside>
    </div>
  );
}
