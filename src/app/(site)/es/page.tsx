import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/site/photo";
import { Eyebrow, H2, SecHead, Section, Stairs, Steps, WRAP } from "@/components/site/blocks";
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

const PROMESAS = [
  ["Gratis para candidatos", "Solicitar siempre es gratis. Ninguna empresa puede pedirle dinero."],
  ["Empresas verificadas", "Nuestro equipo revisa cada empresa antes de que pueda publicar."],
  ["Pago a la vista", "Cada puesto muestra el pago por hora, o indica si es por crédito académico o sin pago."],
  ["Cerca de casa", "Puestos a los que puede llegar en PATH, tren ligero o autobús."],
];

export default function Inicio() {
  return (
    <main id="main" lang="es">
      <section className="bg-gradient-to-b from-sky-soft to-paper pb-16 pt-10 sm:pt-14">
        <div className={`${WRAP} grid items-center gap-12 min-[900px]:grid-cols-[1.05fr_.95fr]`}>
          <div>
            <Eyebrow>Pasantías, prácticas y primeros empleos en Nueva Jersey</Eyebrow>
            <h1 className="text-[36px] font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-[52px]">Empiece su carrera cerca de casa.</h1>
            <p className="mt-4 max-w-[620px] text-lg text-ink-muted">Internships4All conecta a personas de Jersey City y el condado de Hudson con empresas locales. Para los candidatos es gratis.</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <ButtonLink href="/es/registro" size="lg" variant="accent">Crear cuenta gratis</ButtonLink>
              <ButtonLink href="/internships" size="lg" variant="outline">Ver vacantes (en inglés)</ButtonLink>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-[0_30px_60px_rgba(11,18,32,.18)] max-[899px]:-order-1 max-[899px]:aspect-[16/9]">
            <Photo name="applicant-at-laptop" alt="Joven profesional sonriendo mientras trabaja en una computadora portátil" priority />
          </div>
        </div>
      </section>
      <section aria-label="Nuestras promesas" className="border-y border-line">
        <ul className={`${WRAP} grid gap-6 py-7 sm:grid-cols-2 lg:grid-cols-4`}>
          {PROMESAS.map(([title, body]) => (
            <li key={title}>
              <b className="block">{title}</b>
              <span className="text-sm text-ink-muted">{body}</span>
            </li>
          ))}
        </ul>
      </section>
      <Section>
        <SecHead eyebrow="Cómo funciona" title="Tres pasos sencillos" />
        <Steps items={STEPS} art={["step-profile", "step-apply", "step-hear-back"]} />
      </Section>
      <Section alt>
        <SecHead eyebrow="Áreas" title="Busque puestos en su área" />
        <ul className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
          {FIELDS.map(([label, category]) => (
            <li key={category}>
              <Link href={`/internships?category=${encodeURIComponent(category!)}`} className="flex h-full min-h-16 items-center justify-between gap-3 rounded-[14px] border border-line bg-paper-raised px-5 py-[18px] font-bold hover:border-sky hover:text-sky">
                {label} <span aria-hidden>→</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <section className="relative overflow-hidden bg-sky text-white">
        <Stairs />
        <div className={`${WRAP} relative flex flex-wrap items-center justify-between gap-6 py-16`}>
          <div>
            <H2>¿Busca pasantes?</H2>
            <p className="mt-2 text-[#E3E9FF]">Publique su primer puesto gratis y reciba candidatos de la zona.</p>
          </div>
          <ButtonLink href="/es/empleadores" variant="white" size="lg">Información para empleadores</ButtonLink>
        </div>
      </section>
    </main>
  );
}
