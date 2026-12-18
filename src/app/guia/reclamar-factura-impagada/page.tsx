import type { Metadata } from "next";
import Link from "next/link";
import { BotonPreferencias } from "@/components/consent/boton-preferencias";
import { CobraMark } from "@/components/logo";

// Página pública de captación SEO: la guía que busca un autónomo cuando un
// cliente no le paga. Contenido estático; enlaza a la calculadora, al
// generador de cartas y al registro gratuito. Actualizar el tipo de interés
// cada semestre (enero y julio, publicación en el BOE).

const BOE_LEY = "https://www.boe.es/buscar/act.php?id=BOE-A-2004-21830";

export const metadata: Metadata = {
  title: "Cómo reclamar una factura impagada (intereses y 40 €)",
  description:
    "Tu cliente no paga: plazos de la Ley 3/2004, intereses de demora automáticos, los 40 € por costes de cobro y la plantilla de reclamación lista para enviar.",
  alternates: { canonical: "/guia/reclamar-factura-impagada" },
  openGraph: {
    title: "Cómo reclamar una factura impagada sin quemar la relación",
    description:
      "Plazos, intereses de demora y 40 € de la Ley 3/2004, el orden de reclamación que funciona y la plantilla en tres tonos, lista para copiar.",
    url: "/guia/reclamar-factura-impagada",
    siteName: "Cobra",
    locale: "es_ES",
    // La convención opengraph-image de la raíz no se hereda cuando la
    // página define su propio openGraph: hay que referenciarla.
    images: ["/opengraph-image"],
    type: "article",
  },
};

const PASOS = [
  {
    titulo: "Recordatorio amable (día 1–7 de retraso)",
    texto:
      "La mayoría de impagos son despistes o tesorería, no mala fe. Un correo breve con número de factura, importe, vencimiento, la factura adjunta otra vez y tus datos de pago resuelve más de lo que parece.",
  },
  {
    titulo: "Segundo aviso con cifras (día 7–21)",
    texto:
      "Aquí mencionas la ley con calma: la factura ya genera intereses y los 40 €. Un truco que funciona: di cuánto suma hoy y ofrece no reclamar intereses ni los 40 € si el pago llega en 7 días. Le das una salida digna y una fecha.",
  },
  {
    titulo: "Requerimiento formal (desde el día 21–30)",
    texto:
      "Por un medio que deje constancia (burofax con acuse y certificación de contenido, o correo certificado): factura, principal, intereses calculados a fecha, 40 € y un plazo claro de pago, por ejemplo 10 días naturales. Este paso además te sirve como intento de acuerdo previo si acabas en un proceso monitorio.",
  },
  {
    titulo: "Si no paga: proceso monitorio",
    texto:
      "Con la factura y el requerimiento puedes ir a monitorio; la petición inicial no requiere abogado ni procurador. Antes de litigar, valora coste, tiempo y si ese cliente volverá a comprar.",
  },
];

const ERRORES = [
  "Esperar «a ver si paga» sin fecha: cada semana sin reclamar normaliza el retraso.",
  "Reclamar solo el principal y regalar intereses y 40 € sin decirlo: si los perdonas, que sea a cambio de pago inmediato, no por defecto.",
  "Amenazar con lo que no vas a hacer: un tono firme y con cifras persuade más que un ultimátum vacío.",
  "No dejar constancia: sin requerimiento fehaciente, todo se vuelve tu palabra contra la suya.",
];

const PLANTILLAS = [
  {
    titulo: "Versión amable (primer aviso)",
    asunto: "Recordatorio de pago — factura [N.º] por [importe] €",
    cuerpo: [
      "Hola [nombre]:",
      "Te escribo por la factura [N.º], de [importe] €, que venció el [fecha]. Te la adjunto de nuevo por si se quedó en algún correo. Puedes pagarla por transferencia a [IBAN].",
      "Si ya la has pagado, ignora este mensaje. Y si hay algún problema con la factura, dímelo y lo resolvemos.",
      "Gracias, [Tu nombre]",
    ],
  },
  {
    titulo: "Versión firme (segundo aviso, con la ley)",
    asunto: "Factura [N.º] vencida hace [X] días — importe actualizado",
    cuerpo: [
      "Hola [nombre]:",
      "La factura [N.º], de [importe] €, venció el [fecha] y sigue pendiente. Según la Ley 3/2004, desde el vencimiento genera intereses de demora (10,40 % anual este semestre) y una compensación de 40 € por costes de cobro. A día de hoy el total es [total] €: [importe] € de principal + [intereses] € de intereses + 40 €.",
      "Si recibo el pago del principal en los próximos 7 días, no te reclamaré ni los intereses ni los 40 €. Pasado ese plazo, reclamaré el importe completo.",
      "Datos de pago: [IBAN]. Quedo atento, [Tu nombre]",
    ],
  },
  {
    titulo: "Versión formal (requerimiento, para burofax o correo certificado)",
    asunto: "Requerimiento de pago — factura [N.º]",
    cuerpo: [
      "[Ciudad], a [fecha]",
      "D./D.ª [tu nombre], con NIF [—], requiere a [empresa/cliente], con CIF/NIF [—], el pago de la factura [N.º], de fecha [—] y vencimiento [—], por importe de [importe] €, más los intereses de demora devengados conforme a los arts. 5 y 7 de la Ley 3/2004 ([intereses] € a fecha de hoy, al 10,40 % anual) y 40 € de compensación por costes de cobro (art. 8), total [total] € a la fecha de este escrito.",
      "Se le concede un plazo de 10 días naturales desde la recepción para efectuar el pago en la cuenta [IBAN]. Transcurrido sin pago, se ejercitarán las acciones que correspondan, incluido el proceso monitorio, con reclamación de intereses y costas.",
      "Atentamente, [firma]",
    ],
  },
];

const FAQS = [
  {
    q: "¿Cuánto tiempo tiene mi cliente para pagarme?",
    a: "Si es una empresa o un autónomo y no pactasteis otro plazo, 30 días naturales desde que entregas el servicio o la mercancía. Podéis pactar más, pero nunca más de 60 días: un pacto por encima es nulo, aunque lo hayas firmado (Ley 3/2004).",
  },
  {
    q: "¿Puedo reclamar intereses y los 40 € sin haberlos pactado?",
    a: "Sí. Se devengan automáticamente desde el día siguiente al vencimiento, sin aviso ni pacto por escrito: intereses al tipo oficial del BOE cada semestre (BCE + 8 puntos; 10,40 % anual en el segundo semestre de 2026) más 40 € por factura en concepto de costes de cobro.",
  },
  {
    q: "¿Y si mi cliente es un particular?",
    a: "La Ley 3/2004 no aplica a consumidores: mandan vuestro contrato y, en su defecto, el interés legal del dinero. Los plazos y los 40 € de esta guía son para operaciones entre empresas y autónomos.",
  },
  {
    q: "¿Cuándo paso a la vía judicial?",
    a: "Cuando la vía amistosa se agota: sin respuesta tras varias reclamaciones escritas y un requerimiento fehaciente. El proceso monitorio es la vía habitual para deudas documentadas; la petición inicial no requiere abogado ni procurador.",
  },
];

const URL_PAGINA = "https://micobra.es/guia/reclamar-factura-impagada";

// Article + BreadcrumbList además del FAQ: la guía es contenido editorial y
// así Google la lee como tal, con miga de pan en el resultado.
const faqJsonLd = {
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
      "@type": "Article",
      "@id": `${URL_PAGINA}#article`,
      headline: "Cómo reclamar una factura impagada",
      description:
        "Plazos de la Ley 3/2004, intereses de demora automáticos, los 40 € por costes de cobro y la plantilla de reclamación en tres tonos.",
      inLanguage: "es-ES",
      mainEntityOfPage: URL_PAGINA,
      author: { "@id": "https://micobra.es/#organization" },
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
          name: "Cómo reclamar una factura impagada",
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

export default function GuiaReclamarFacturaPage() {
  return (
    <main className="flex min-h-dvh flex-col bg-papel text-grafito">
      <script
        type="application/ld+json"
        // JSON generado desde constantes propias, sin input del usuario.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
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
            Guía gratuita — Ley 3/2004
          </p>
          <h1 className="mt-4 font-display text-3xl tracking-tight text-tinta sm:text-4xl">
            Cómo reclamar una factura impagada sin quemar la relación con tu
            cliente
          </h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-grafito/80">
            Si tu cliente es una empresa o un autónomo, la Ley 3/2004 ya está
            de tu parte, sin que hayas pactado nada especial. Esto es lo que
            puedes reclamar, en qué orden y con qué palabras.
          </p>

          <section className="mt-12">
            <h2 className="font-display text-2xl tracking-tight text-tinta">
              Lo primero: la ley ya está de tu parte
            </h2>
            <ul className="mt-5 space-y-4 text-sm leading-relaxed text-grafito/80">
              <li>
                <strong className="font-semibold text-tinta">
                  Plazo de pago:
                </strong>{" "}
                30 días naturales desde la entrega si no pactasteis otro
                plazo; como máximo 60, y un pacto por encima es nulo.
              </li>
              <li>
                <strong className="font-semibold text-tinta">
                  Intereses automáticos:
                </strong>{" "}
                desde el día siguiente al vencimiento, sin avisar. El tipo
                legal es el del BCE más 8 puntos, publicado en el BOE cada
                semestre:{" "}
                <strong className="font-semibold text-tinta">
                  10,40 % anual en el segundo semestre de 2026
                </strong>
                .
              </li>
              <li>
                <strong className="font-semibold text-tinta">
                  40 € fijos por factura:
                </strong>{" "}
                compensación por costes de cobro, sin justificar ningún gasto.
                Si tus costes acreditados (burofax, abogado) superan esa
                cifra, puedes reclamar también la diferencia.
              </li>
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-grafito/80">
              Ojo: esto vale entre empresas y autónomos. Si tu cliente es un
              particular, no aplican ni los plazos ni los 40 €; manda vuestro
              contrato y el interés legal del dinero.
            </p>
          </section>

          <section className="mt-12 rounded-2xl border border-linea bg-white p-6 sm:p-7">
            <h2 className="font-display text-xl tracking-tight text-tinta">
              Cuánto te deben hoy: un ejemplo
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-grafito/80">
              Factura de 2.500 € vencida hace 45 días, cliente empresa:
              intereses 2.500 × 10,40 % × 45 ÷ 365 ={" "}
              <strong className="font-semibold text-tinta">32,05 €</strong>,
              más 40 € de costes de cobro. Total a reclamar hoy:{" "}
              <strong className="font-semibold text-tinta">2.572,05 €</strong>
              , y sigue subiendo cada día.
            </p>
            <Link
              href="/calculadora-intereses-demora"
              className="mt-4 inline-block rounded-lg border border-linea px-4 py-2 text-sm font-medium text-tinta transition hover:border-cobra/40 hover:text-cobra"
            >
              Calcula los intereses de tu factura →
            </Link>
          </section>

          <section className="mt-14">
            <h2 className="font-display text-2xl tracking-tight text-tinta">
              El orden que funciona
            </h2>
            <div className="mt-8 space-y-6">
              {PASOS.map((p, i) => (
                <div key={p.titulo} className="border-t border-linea pt-5">
                  <p className="font-mono text-sm text-cobra">{i + 1}</p>
                  <h3 className="mt-2 font-medium text-tinta">{p.titulo}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-grafito/80">
                    {p.texto}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-14">
            <h2 className="font-display text-2xl tracking-tight text-tinta">
              Los errores que te cuestan dinero
            </h2>
            <ul className="mt-5 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-grafito/80">
              {ERRORES.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </section>

          <section className="mt-14">
            <h2 className="font-display text-2xl tracking-tight text-tinta">
              Plantilla de reclamación en tres tonos
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-grafito/80">
              Copia, rellena los corchetes y envía. Si prefieres que se genere
              con tus datos y los intereses ya calculados, usa el{" "}
              <Link
                href="/carta-reclamacion-factura-impagada"
                className="text-cobra underline decoration-cobra/40 underline-offset-4"
              >
                generador de cartas gratuito
              </Link>
              . Para el requerimiento formal tienes el{" "}
              <Link
                href="/modelo-burofax-reclamacion-factura-impagada"
                className="text-cobra underline decoration-cobra/40 underline-offset-4"
              >
                modelo de burofax
              </Link>{" "}
              con los intereses ya calculados.
            </p>
            <div className="mt-8 space-y-8">
              {PLANTILLAS.map((p) => (
                <div
                  key={p.titulo}
                  className="rounded-2xl border border-linea bg-white p-6"
                >
                  <h3 className="font-medium text-tinta">{p.titulo}</h3>
                  <p className="mt-3 font-mono text-xs text-grafito/60">
                    Asunto: {p.asunto}
                  </p>
                  {p.cuerpo.map((parrafo) => (
                    <p
                      key={parrafo.slice(0, 40)}
                      className="mt-3 text-sm leading-relaxed text-grafito/80"
                    >
                      {parrafo}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <div className="mt-12 rounded-2xl bg-tinta p-6 text-marfil sm:p-8">
            <h2 className="font-display text-xl tracking-tight sm:text-2xl">
              O deja que Cobra reclame por ti.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-marfil/70">
              El problema no suele ser saber qué decir: es acordarte, atreverte
              y repetirlo factura tras factura. Cobra envía los recordatorios
              en tu nombre, con tonos escalonados, suma los intereses de la
              Ley 3/2004 y los 40 € cuando toca, y se detiene en cuanto te
              pagan. Plan Free: 2 facturas en seguimiento, sin tarjeta.
            </p>
            <Link
              href="/signup"
              className="mt-5 inline-block rounded-lg bg-cobra px-5 py-2.5 text-sm font-medium text-white transition hover:bg-cobra-oscuro"
            >
              Reclama tu primera factura gratis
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
        </section>

        <footer className="border-t border-linea py-8 text-sm text-grafito/60">
          <p>
            Guía orientativa, no asesoramiento jurídico. Para un caso
            concreto, consulta con tu gestoría o un profesional. Tipo de
            interés vigente en el segundo semestre de 2026.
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
