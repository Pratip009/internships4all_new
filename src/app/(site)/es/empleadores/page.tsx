import type { Metadata } from "next";
import { Photo } from "@/components/site/photo";
import { H2, PageHead, SecHead, Section, Steps } from "@/components/site/blocks";
import { ButtonLink } from "@/components/ui/button";
import { GRANT_RULES_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contrate pasantes en el condado de Hudson",
  description: "Publique pasantías y prácticas clínicas en Jersey City y el condado de Hudson. El primer puesto es gratis.",
  alternates: { canonical: "/es/empleadores", languages: { "en-US": "/for-employers", es: "/es/empleadores" } },
};

const STEPS = [
  ["Cree la página de su empresa", "Verificamos cada empresa, normalmente en un día hábil."],
  ["Publique el puesto", "Describa el trabajo, el pago por hora y los requisitos."],
  ["Revise a los candidatos", "Vea perfiles, currículums y respuestas en un solo lugar."],
  ["Entreviste y contrate", "Envíe invitaciones con fecha, hora y enlace."],
];

export default function Empleadores() {
  return (
    <main id="main" lang="es">
      <PageHead home="Inicio" crumb="Para empleadores" title="Encuentre pasantes cerca de su negocio" text="Publique gratis y llegue a estudiantes y graduados de programas de capacitación en Jersey City y el condado de Hudson." />
      <Section>
        <SecHead eyebrow="Cómo funciona" title="De la publicación a la contratación" action={<ButtonLink href="/es/registro?role=employer" variant="accent" size="lg">Crear cuenta de empleador</ButtonLink>} />
        <Steps items={STEPS} art={["hire-company", "hire-post", "hire-review", "hire-interview"]} />
      </Section>
      <Section alt wrap="grid items-center gap-8 min-[900px]:grid-cols-2 min-[900px]:gap-14">
        <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[22px]">
          <Photo name="employer-interview-handshake" alt="Gerente de contratación saludando a una candidata después de una entrevista" />
        </div>
        <div>
          <H2>Subvención de Nueva Jersey para pasantías</H2>
          <p className="mt-3 text-ink-muted">
            Es posible que su empresa pueda recibir ayuda del estado para pagar a pasantes universitarios. Usted mismo presenta la solicitud al estado; las agencias de personal no pueden participar.
          </p>
          <ButtonLink href={GRANT_RULES_URL} target="_blank" rel="noopener noreferrer" variant="outline" size="lg" className="mt-6">Lea las reglas (en inglés)</ButtonLink>
        </div>
      </Section>
    </main>
  );
}
