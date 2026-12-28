import type { Metadata } from "next";
import { WRAP } from "@/components/site/blocks";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Pasantías en Jersey City y el condado de Hudson",
  description: "Pasantías pagadas y prácticas clínicas en Jersey City y el condado de Hudson, Nueva Jersey. Gratis para candidatos.",
  alternates: { canonical: "/es", languages: { "en-US": "/", es: "/es" } },
};

const FIELDS = [
  ["Asistente médico", "Medical Assistant"], ["Flebotomía", "Phlebotomy"], ["Técnico en cuidado de pacientes", "Patient Care Technician"], ["Electrocardiograma (EKG)", "EKG"],
  ["Facturación y codificación médica", "Medical Billing and Coding"], ["Recepción", "Front Desk"], ["Marketing", "Marketing"], ["Finanzas", "Finance"],
];
const STEPS = [
  ["Cree su perfil", "Agregue sus habilidades, estudios y un currículum en PDF. Solo se hace una vez."],
  ["Solicite puestos verificados", "Nuestro equipo revisa cada empresa antes de que pueda publicar."],
  ["Siga cada solicitud", "Vea si la empresa la recibió, la revisó o quiere entrevistarle."],
];

export default function Inicio() {
  return (
    <main id="main" lang="es" className="bg-gradient-to-b from-sky-soft to-paper to-[640px] pb-20">
      <div className={WRAP}>
      <section className="py-16 lg:py-24">
        <h1 className="max-w-4xl font-display text-[40px] font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-[60px]">Encuentre la pasantía que lo empieza todo.</h1>
        <p className="mt-6 max-w-xl text-lg text-ink-soft">Pasantías pagadas y prácticas clínicas en Jersey City y el condado de Hudson, con empresas verificadas. Solicitar siempre es gratis.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/es/registro" size="lg" variant="accent">Crear cuenta gratis</ButtonLink>
          <ButtonLink href="/internships" size="lg" variant="outline">Ver vacantes (en inglés)</ButtonLink>
        </div>
      </section>
      <section>
        <h2 className="font-display text-3xl font-bold tracking-[-0.02em]">Áreas</h2>
        <ul className="mt-6 flex flex-wrap gap-2.5">
          {FIELDS.map(([label, category]) => (
            <li key={category}>
              <a href={`/internships?category=${encodeURIComponent(category!)}`} className="inline-flex rounded-full border border-line bg-paper-raised px-4 py-2 text-[15px] font-medium hover:border-ink hover:bg-ink hover:text-white">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="pt-20">
        <h2 className="font-display text-3xl font-bold tracking-[-0.02em]">Cómo funciona</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-3">
          {STEPS.map(([title, body], i) => (
            <li key={title}>
              <span className="font-display text-5xl font-extrabold text-marigold-deep">{i + 1}</span>
              <h3 className="mt-2 font-display text-lg font-semibold">{title}</h3>
              <p className="mt-1.5 text-[15px] text-ink-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-20 rounded-[28px] bg-ink p-8 text-white sm:p-12">
        <h2 className="font-display text-3xl font-bold tracking-[-0.02em]">¿Busca pasantes?</h2>
        <p className="mt-3 max-w-lg text-white/75">Publique su primer puesto gratis y reciba candidatos de la zona.</p>
        <ButtonLink href="/es/empleadores" size="lg" className="mt-6">Información para empleadores</ButtonLink>
      </section>
      </div>
    </main>
  );
}
