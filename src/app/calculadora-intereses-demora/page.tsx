import type { Metadata } from "next";
import Link from "next/link";
import { BotonPreferencias } from "@/components/consent/boton-preferencias";
import { CobraMark } from "@/components/logo";
import { Calculator } from "./calculator";

// Página pública de captación SEO: la calculadora que un autónomo busca en
// Google cuando le deben una factura. Todo el cálculo corre en el navegador
// con la misma librería que usa la app (src/lib/late-interest.ts).

const TIPO_DEMORA = "10,40 %";
const SEMESTRE = "2.º semestre de 2026";
const BOE_LEY = "https://www.boe.es/buscar/act.php?id=BOE-A-2004-21830";

export const metadata: Metadata = {
  title: "Calculadora de intereses de demora (Ley 3/2004) — gratis y al día",
  description:
    "Calcula cuánto puedes reclamar por una factura impagada: interés de demora oficial por semestres (BOE) más la compensación de 40 € por costes de cobro. Sin registrarte.",
  alternates: { canonical: "/calculadora-intereses-demora" },
  openGraph: {
    title: "Calculadora de intereses de demora — Ley 3/2004",
    description:
      "Importe, fecha de vencimiento, y sabrás cuánto interés de demora y compensación puedes reclamar por tu factura impagada.",
    url: "/calculadora-intereses-demora",
    siteName: "Cobra",
    locale: "es_ES",
    // La convención opengraph-image de la raíz no se hereda cuando la
    // página define su propio openGraph: hay que referenciarla.
    images: ["/opengraph-image"],
    type: "website",
  },
};

const FAQS = [
  {
    q: "¿Qué interés de demora puedo reclamar por una factura impagada?",
    a: `El tipo legal de demora en operaciones comerciales: el tipo del BCE más 8 puntos, publicado cada semestre en el BOE. Ahora mismo (${SEMESTRE}) es el ${TIPO_DEMORA} anual. Se devenga desde el día siguiente al vencimiento, y esta calculadora aplica a cada tramo el tipo de su semestre.`,
  },
  {
    q: "¿Tengo que haberlo pactado en el contrato o avisar antes?",
    a: "No. La Ley 3/2004 lo establece de forma automática para operaciones entre empresas y autónomos: sin necesidad de aviso previo ni de pacto por escrito. Si el contrato fija un interés distinto, prevalece el pactado (con límites frente a cláusulas abusivas).",
  },
  {
    q: "¿Qué son los 40 € de compensación?",
    a: "El artículo 8 de la ley reconoce una cantidad fija de 40 € por factura en concepto de costes de cobro, sin necesidad de justificarlos, y además el resto de costes acreditados que superen esa cifra.",
  },
  {
    q: "¿A qué facturas se aplica?",
    a: "A operaciones comerciales entre empresas, o entre empresas y autónomos, en España. Quedan fuera las operaciones con consumidores y las deudas con las Administraciones Públicas (que tienen su propio régimen de plazos).",
  },
];

const URL_PAGINA = "https://micobra.es/calculadora-intereses-demora";

// Un solo bloque con @graph en vez de tres <script> sueltos: los nodos se
// referencian entre sí por @id (la app cita a su editor, el FAQ cuelga de la
// página) y Google lee una única estructura coherente en lugar de tres islas.
//
// FAQPage abre el rich result de preguntas; SoftwareApplication es lo que hace
// que la página compita como herramienta —con precio 0, que es el dato que
// mira Google para no pedir más señales—; BreadcrumbList da la miga de pan en
// el resultado en vez de la URL cruda.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://micobra.es/#organization",
      name: "Cobra",
      url: "https://micobra.es",
      description:
        "Recordatorios de cobro automáticos para autónomos y estudios en España.",
      logo: "https://micobra.es/icon.svg",
      sameAs: [
        "https://github.com/Nylander26/cobra",
        "https://www.indiehackers.com/product/cobra",
      ],
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${URL_PAGINA}#app`,
      name: "Calculadora de intereses de demora",
      url: URL_PAGINA,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      inLanguage: "es-ES",
      description:
        "Calcula el interés de demora de una factura impagada aplicando el tipo legal del BOE de cada semestre, más la compensación fija de 40 € por costes de cobro del artículo 8 de la Ley 3/2004.",
      // Gratis y sin registro: las dos objeciones que decide alguien antes de
      // hacer clic en un resultado de búsqueda.
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      isAccessibleForFree: true,
      publisher: { "@id": "https://micobra.es/#organization" },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${URL_PAGINA}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Cobra",
          item: "https://micobra.es",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Calculadora de intereses de demora",
          item: URL_PAGINA,
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${URL_PAGINA}#faq`,
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function CalculadoraPage() {
  return (
    <main className="flex min-h-dvh flex-col bg-papel text-grafito">
      <script
        type="application/ld+json"
        // JSON generado desde constantes propias, sin input del usuario.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto w-full max-w-3xl px-6">
        <header className="flex h-20 items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-tinta"
            aria-label="Cobra — inicio"
          >
            <CobraMark className="h-7 w-7" />
            <span className="font-display text-2xl">Cobra</span>
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-cobra px-4 py-2 text-sm font-medium text-white transition hover:bg-cobra-oscuro"
          >
            Empezar gratis
          </Link>
        </header>

        <section className="pb-16 pt-10 sm:pt-14">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-cobra">
            Ley 3/2004 — Medidas contra la morosidad
          </p>
          <h1 className="mt-4 font-display text-3xl tracking-tight text-tinta sm:text-4xl">
            Calculadora de intereses de demora
          </h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-grafito/80">
            Te deben una factura. La ley te debe algo más: interés de demora
            desde el día siguiente al vencimiento —hoy el{" "}
            <strong className="font-semibold text-tinta">{TIPO_DEMORA}</strong>{" "}
            anual— y <strong className="font-semibold text-tinta">40 €</strong>{" "}
            de compensación por costes de cobro. Calcula cuánto, con los tipos
            oficiales de cada semestre.
          </p>

          <div className="mt-10">
            <Calculator />
          </div>

          <div className="mt-12 rounded-2xl bg-tinta p-6 text-marfil sm:p-8">
            <h2 className="font-display text-xl tracking-tight sm:text-2xl">
              ¿Y si no tuvieras que calcular esto?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-marfil/70">
              Cobra persigue tus facturas por ti: recordatorios automáticos que
              suben de tono con elegancia, con los intereses de la Ley 3/2004
              calculados e incluidos en la reclamación cuando tú decidas.
            </p>
            <Link
              href="/signup"
              className="mt-5 inline-block rounded-lg bg-cobra px-5 py-2.5 text-sm font-medium text-white transition hover:bg-cobra-oscuro"
            >
              Reclamar mis facturas gratis
            </Link>
          </div>

          <section className="mt-14">
            <h2 className="font-display text-2xl tracking-tight text-tinta">
              Preguntas frecuentes
            </h2>
            <dl className="mt-6 space-y-6">
              {FAQS.map((f) => (
                <div key={f.q}>
                  <dt className="font-medium text-tinta">{f.q}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-grafito/80">
                    {f.a}
                  </dd>
                </div>
              ))}
            </dl>
            <a
              href={BOE_LEY}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-block font-mono text-xs text-cobra underline decoration-cobra/40 underline-offset-4"
            >
              Texto consolidado de la Ley 3/2004 en el BOE ↗
            </a>
          </section>

          <div className="mt-12 rounded-2xl border border-linea bg-white p-6 sm:p-7">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-cobra">
              También te puede servir
            </p>
            <h2 className="mt-2 font-display text-xl tracking-tight text-tinta">
              La carta para reclamar esa factura, ya escrita
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-grafito/80">
              Elige el tono —del recordatorio amable a la última notificación
              con estos intereses incluidos— y copia el texto listo para
              enviar.
            </p>
            <Link
              href="/carta-reclamacion-factura-impagada"
              className="mt-4 inline-block rounded-lg border border-linea px-4 py-2 text-sm font-medium text-tinta transition hover:border-cobra/40 hover:text-cobra"
            >
              Generar la carta de reclamación →
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-grafito/80">
              ¿No sabes por dónde empezar? La{" "}
              <Link
                href="/guia/reclamar-factura-impagada"
                className="text-cobra underline decoration-cobra/40 underline-offset-4"
              >
                guía para reclamar una factura impagada
              </Link>{" "}
              te da el orden completo, con plantilla en tres tonos. Y si la
              vía amistosa se agota, el{" "}
              <Link
                href="/modelo-burofax-reclamacion-factura-impagada"
                className="text-cobra underline decoration-cobra/40 underline-offset-4"
              >
                modelo de burofax de reclamación de factura impagada
              </Link>{" "}
              deja constancia fehaciente del requerimiento.
            </p>
          </div>
        </section>

        <footer className="border-t border-linea py-8 text-sm text-grafito/60">
          <p>
            Esta calculadora es orientativa y no constituye asesoramiento
            jurídico. Tipos oficiales publicados semestralmente en el BOE.
          </p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/legal/privacidad" className="hover:text-cobra">
              Privacidad
            </Link>
            <Link href="/legal/cookies" className="hover:text-cobra">
              Cookies
            </Link>
            <BotonPreferencias className="hover:text-cobra" />
          </p>
        </footer>
      </div>
    </main>
  );
}
