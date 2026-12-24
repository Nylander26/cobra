"use client";

import { useActionState, useEffect, useState } from "react";
import {
  computeLateInterest,
  type LateInterest,
} from "@/lib/late-interest";
import { trackMeta, trackPixel } from "@/lib/meta/client";
import { formatCents, parseAmountToCents } from "@/lib/money";
import { type CalculoState, enviarCalculo } from "./actions";

// `dueRaw` viaja con el resultado porque el formulario de envío lo reenvía al
// servidor: allí el cálculo se rehace de cero y no se fía de estas cifras.
type Result = LateInterest & { amountCents: number; dueRaw: string };

// El cálculo corre solo en el handler (nunca en render): "hoy" se decide al
// pulsar el botón y la página queda 100 % estática.
export function Calculator() {
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const form = new FormData(event.currentTarget);
    const amountCents = parseAmountToCents(String(form.get("importe")));
    const dueRaw = String(form.get("vencimiento"));

    if (!amountCents || amountCents <= 0) {
      setError("Escribe el importe de la factura (por ejemplo 1.250,50).");
      setResult(null);
      return;
    }
    const dueDate = new Date(`${dueRaw}T00:00:00Z`);
    if (!dueRaw || Number.isNaN(dueDate.getTime())) {
      setError("Escribe la fecha de vencimiento de la factura.");
      setResult(null);
      return;
    }

    const asOf = new Date();
    if (dueDate > asOf) {
      setError(
        "Esa factura aún no ha vencido: no devenga intereses de demora todavía.",
      );
      setResult(null);
      return;
    }

    setResult({
      ...computeLateInterest(amountCents, dueDate, asOf),
      amountCents,
      dueRaw,
    });

    // Solo píxel: es un visitante anónimo, sin email, así que la CAPI aportaría
    // poco y costaría una request. Se manda el uso real de la herramienta, no
    // la visita: es la señal que separa tráfico curioso de tráfico interesado.
    trackPixel("ViewContent", {
      content_name: "calculadora-intereses-demora",
      content_category: "herramienta",
    });
  }

  return (
    <div className="rounded-2xl border border-linea bg-white p-6 shadow-[0_1px_2px_rgba(18,36,28,0.06)] sm:p-8">
      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
        <label className="block space-y-1">
          <span className="text-sm font-medium text-grafito">
            Importe de la factura (€)
          </span>
          <input
            name="importe"
            type="text"
            inputMode="decimal"
            placeholder="1.250,50"
            required
            className="w-full rounded-lg border border-linea bg-white px-3 py-2 text-sm text-tinta outline-none transition placeholder:text-grafito/40 focus:border-cobra focus:ring-1 focus:ring-cobra"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium text-grafito">
            Fecha de vencimiento
          </span>
          <input
            name="vencimiento"
            type="date"
            required
            className="w-full rounded-lg border border-linea bg-white px-3 py-2 text-sm text-tinta outline-none transition focus:border-cobra focus:ring-1 focus:ring-cobra"
          />
        </label>
        <button
          type="submit"
          className="self-end rounded-lg bg-cobra px-5 py-2 text-sm font-medium text-white transition hover:bg-cobra-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobra"
        >
          Calcular
        </button>
      </form>

      {error && (
        <p className="mt-4 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-6 border-t border-linea pt-6" aria-live="polite">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-grafito/60">
                Interés de demora
              </p>
              <p className="mt-1 text-2xl font-semibold text-tinta">
                {formatCents(result.interesCents)}
              </p>
              <p className="text-xs text-grafito/60">
                {result.dias} {result.dias === 1 ? "día" : "días"} de mora
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-grafito/60">
                Costes de cobro (art. 8)
              </p>
              <p className="mt-1 text-2xl font-semibold text-tinta">
                {formatCents(result.compensacionCents)}
              </p>
              <p className="text-xs text-grafito/60">fijos, por factura</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-cobra">
                Total reclamable extra
              </p>
              <p className="mt-1 text-2xl font-semibold text-cobra">
                {formatCents(result.totalCents)}
              </p>
              <p className="text-xs text-grafito/60">
                además de los {formatCents(result.amountCents)} de la factura
              </p>
            </div>
          </div>

          {result.segments.length > 0 && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[24rem] text-sm">
                <thead className="text-left text-xs uppercase tracking-wide text-grafito/60">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Semestre</th>
                    <th className="py-2 pr-4 font-medium">Tipo anual</th>
                    <th className="py-2 pr-4 font-medium">Días</th>
                    <th className="py-2 font-medium">Interés</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-linea">
                  {result.segments.map((s) => (
                    <tr key={s.periodo}>
                      <td className="py-2 pr-4 text-tinta">{s.periodo}</td>
                      <td className="py-2 pr-4 text-grafito">
                        {s.tipo.toLocaleString("es-ES")} %{s.estimated ? " *" : ""}
                      </td>
                      <td className="py-2 pr-4 text-grafito">{s.dias}</td>
                      <td className="py-2 text-tinta">
                        {formatCents(s.interesCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {result.estimated && (
                <p className="mt-2 text-xs text-grafito/60">
                  * Tipo estimado: el BOE aún no ha publicado el de ese
                  semestre; se usa el último conocido.
                </p>
              )}
            </div>
          )}

          <CapturaEmail
            // Recalcular otra factura tiene que devolver el formulario: sin la
            // key, el "te lo hemos enviado" del cálculo anterior se queda fijo.
            key={`${result.amountCents}-${result.dueRaw}`}
            importe={String(result.amountCents / 100).replace(".", ",")}
            vencimiento={result.dueRaw}
            total={result.totalCents}
          />
        </div>
      )}
    </div>
  );
}

// El registro es demasiado para quien acaba de llegar de un anuncio: pide
// nombre, contraseña y confirmar el correo antes de haber recibido nada. Aquí
// el intercambio es directo —el desglose que acaba de ver, en su bandeja— y
// deja un contacto cualificado con el que seguir hablando.
function CapturaEmail({
  importe,
  vencimiento,
  total,
}: {
  importe: string;
  vencimiento: string;
  total: number;
}) {
  const [state, formAction, pending] = useActionState<CalculoState, FormData>(
    enviarCalculo,
    {},
  );
  // El correo tecleado, para enlazar al alta con el campo ya relleno. La
  // server action no lo devuelve y no hace falta: ya lo escribió aquí.
  const [emailEnviado, setEmailEnviado] = useState("");

  useEffect(() => {
    if (!state.ok) return;
    // El evento que de verdad hay que optimizar en Meta mientras el volumen de
    // altas sea de un puñado al día: llega con email, así que se manda por los
    // dos canales para que sobreviva al adblock y a iOS.
    void trackMeta("Lead", {
      customData: {
        content_name: "calculadora-intereses-demora",
        value: total / 100,
        currency: "EUR",
      },
    });
  }, [state.ok, total]);

  if (state.ok) {
    return (
      <div
        className="mt-6 rounded-xl border border-cobra/30 bg-cobra/5 p-4"
        aria-live="polite"
      >
        <p className="text-sm font-medium text-tinta">
          Te lo hemos enviado. Revisa tu bandeja (y la carpeta de spam, la
          primera vez).
        </p>
        <p className="mt-1 text-sm text-grafito">
          Dentro tienes el desglose completo para pegarlo en tu reclamación.
        </p>
        <p className="mt-3 text-sm text-grafito">
          ¿Quieres que Cobra persiga esta factura por ti?{" "}
          <a
            href={`/signup?email=${encodeURIComponent(emailEnviado)}&utm_source=calculadora&utm_medium=web&utm_campaign=calculo-demora`}
            className="font-medium text-cobra underline-offset-4 hover:underline"
          >
            Crear cuenta con este correo
          </a>
          : un enlace, sin contraseña, y el importe y el vencimiento ya
          estarán esperándote.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      onSubmit={(event) =>
        setEmailEnviado(
          String(new FormData(event.currentTarget).get("email") ?? "").trim(),
        )
      }
      className="mt-6 rounded-xl border border-linea bg-marfil/60 p-4 sm:p-5"
    >
      <input type="hidden" name="importe" value={importe} />
      <input type="hidden" name="vencimiento" value={vencimiento} />
      <p className="text-sm font-medium text-tinta">
        ¿Te enviamos este desglose por correo?
      </p>
      <p className="mt-1 text-sm text-grafito">
        Con los tipos de cada semestre y el detalle de días, listo para pegarlo
        en tu reclamación. Sin crear cuenta.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="lead-email">
          Tu correo electrónico
        </label>
        <input
          id="lead-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="tu@correo.com"
          className="w-full rounded-lg border border-linea bg-white px-3 py-2 text-sm text-tinta outline-none transition placeholder:text-grafito/40 focus:border-cobra focus:ring-1 focus:ring-cobra"
        />
        <input
          type="text"
          name="empresa"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-lg bg-cobra px-5 py-2 text-sm font-medium text-white transition hover:bg-cobra-oscuro disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobra"
        >
          {pending ? "Enviando…" : "Enviármelo"}
        </button>
      </div>
      {state.error && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {state.error}
        </p>
      )}
      <p className="mt-2 text-xs text-grafito/60">
        Solo para enviarte este cálculo. Nada de listas ni de correos que no
        hayas pedido.
      </p>
    </form>
  );
}
