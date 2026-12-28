import type { Metadata } from "next";
import Link from "next/link";
import { GoogleButton, Divider } from "@/components/google-button";
import { RegisterForm } from "@/components/forms/register-form";

export const metadata: Metadata = {
  title: "Crear una cuenta",
  description: "Regístrese gratis en Internships4all para encontrar pasantías en el condado de Hudson, Nueva Jersey.",
  alternates: { canonical: "/es/registro", languages: { "en-US": "/register", es: "/es/registro" } },
};

export default async function Registro({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams;
  return (
    <div lang="es">
      <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">Cree su cuenta</h1>
      <p className="mt-2 text-ink-muted">
        ¿Ya tiene una?{" "}
        <Link href="/login" className="font-semibold text-sky underline">
          Inicie sesión
        </Link>{" "}
        ·{" "}
        <Link href="/register" lang="en" className="font-semibold text-sky underline">
          English
        </Link>
      </p>
      <div className="mt-8">
        <GoogleButton label="Registrarse con Google" next="/onboarding" pending="Abriendo Google…" />
        <Divider label="o con su correo" />
        <RegisterForm defaultRole={role === "employer" ? "employer" : "student"} lang="es" />
      </div>
      <p className="mt-6 text-sm text-ink-muted">Después del registro, el resto del sitio y los correos están en inglés por ahora.</p>
    </div>
  );
}
