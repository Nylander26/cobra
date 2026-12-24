import { Suspense } from "react";
import { AuthForm } from "../auth-form";

// Se resuelve en build: el botón de Google solo existe si hay credenciales.
const GOOGLE = Boolean(process.env.GOOGLE_CLIENT_ID);

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  // La calculadora enlaza aquí con el correo que el visitante acaba de
  // dejar ("Crear cuenta con este correo"): pre-rellenarlo le ahorra
  // teclearlo otra vez justo en el paso de activación. Leer searchParams
  // fuera de Suspense bloquea el prerender con cacheComponents, así que el
  // formulario pinta primero sin correo y se rellena al resolver.
  return (
    <Suspense
      fallback={<AuthForm mode="signup" google={GOOGLE} />}
    >
      <SignupConEmail searchParams={searchParams} />
    </Suspense>
  );
}

async function SignupConEmail({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const { email } = await searchParams;
  const emailInicial = typeof email === "string" ? email.slice(0, 254) : "";
  return <AuthForm mode="signup" google={GOOGLE} emailInicial={emailInicial} />;
}
