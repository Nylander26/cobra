import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { magicLink } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { renderCobraEmail } from "@/lib/email/cobra-template";
import { getTransport } from "@/lib/email/transport";
import { marcarLeadConvertido } from "@/lib/leads";
import {
  type Atribucion,
  atribucionDeHeaders,
  atribucionDeRequest,
  combinarAtribucion,
  guardarAtribucion,
  leerAtribucion,
} from "@/lib/meta/attrib";
import { enviarEventoMeta } from "@/lib/meta/capi";

// En Vercel cada deployment tiene su propia URL además del dominio estable;
// Better-Auth por defecto solo confía en BETTER_AUTH_URL y respondía
// "Invalid origin" al registrarse desde esas URLs. Las variables VERCEL_*
// las inyecta la plataforma; en local quedan vacías y no añaden nada.
const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter((host): host is string => Boolean(host))
  .map((host) => `https://${host}`);

// Datos del alta que Meta necesita para atribuirla. Compartido por las dos
// puertas de activación: el enlace de verificación y el alta con Google.
async function reportarAlta(
  usuario: { id: string; email: string },
  atribucionRequest: Atribucion,
) {
  const atribucion = combinarAtribucion(
    atribucionRequest,
    await leerAtribucion(usuario.id),
  );
  // Sin consentimiento de marketing no sale nada hacia Meta, igual que en
  // /api/meta/track. El alta se cuenta igual en el embudo propio.
  if (atribucion.marketing !== true) return;
  await enviarEventoMeta({
    eventName: "CompleteRegistration",
    // Determinista: un reintento no cuenta como un alta más.
    eventId: `reg_${usuario.id}`,
    actionSource: "system_generated",
    userData: {
      email: usuario.email,
      externalId: usuario.id,
      fbp: atribucion.fbp,
      fbc: atribucion.fbc,
      clientIp: atribucion.clientIp,
      clientUserAgent: atribucion.clientUserAgent,
    },
  });
}

// "Continuar con Google" solo si hay credenciales: en local y en previews sin
// ellas, el botón no se pinta (ver las páginas de login y signup).
const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          // Siempre el selector de cuentas: quien tiene la personal y la del
          // trabajo en el mismo navegador tiene que poder elegir.
          prompt: "select_account" as const,
        },
      }
    : undefined;

export const auth = betterAuth({
  trustedOrigins: vercelOrigins,
  socialProviders: google,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  // Storage en BD: en serverless, el contador en memoria es por instancia y
  // no frena fuerza bruta/registro masivo. Clave por defecto: IP + ruta.
  rateLimit: {
    enabled: true,
    storage: "database",
    modelName: "rateLimit",
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 3600, max: 5 },
      "/request-password-reset": { window: 3600, max: 5 },
    },
  },
  // Sin email verificado no se entra: Cobra envía correos con reply-to al
  // email del usuario, así que la dirección tiene que ser suya de verdad
  // (anti-abuso de envío y anti-typos). Al intentar entrar sin verificar,
  // Better-Auth reenvía el enlace automáticamente.
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    // Vía de recuperación: sin esto, quien olvida su contraseña (o nunca
    // recibió el correo de verificación) queda fuera para siempre.
    revokeSessionsOnPasswordReset: true,
    async sendResetPassword({ user, url }) {
      await getTransport().send({
        to: user.email,
        from: "Cobra <soporte@micobra.es>",
        subject: "Restablece tu contraseña de Cobra",
        text: `Hola ${user.name},

Alguien (esperamos que tú) ha pedido restablecer la contraseña de tu cuenta de Cobra. Usa este enlace para elegir una nueva:

${url}

El enlace caduca en 1 hora. Si no lo has pedido tú, ignora este mensaje: tu contraseña sigue igual.
`,
        html: renderCobraEmail({
          preheader: "Enlace para elegir una contraseña nueva. Caduca en 1 hora.",
          eyebrow: "Recuperación de acceso",
          heading: "Elige una contraseña nueva",
          paragraphs: [
            `Hola ${user.name}: alguien (esperamos que tú) ha pedido restablecer la contraseña de tu cuenta de Cobra.`,
            "El enlace caduca en 1 hora. Al usarlo, tu email queda confirmado y se cierran las sesiones abiertas.",
          ],
          cta: { label: "Restablecer contraseña", url },
          fallbackUrl: url,
          footer:
            "Si no lo has pedido tú, ignora este mensaje: tu contraseña sigue igual.",
        }),
      });
    },
    // Usar el enlace de reset demuestra acceso al buzón: vale también como
    // verificación del email (rescata cuentas anteriores a la verificación
    // obligatoria que nunca recibieron su correo de activación).
    async onPasswordReset({ user }) {
      await db
        .update(schema.user)
        .set({ emailVerified: true })
        .where(eq(schema.user.id, user.id));
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    // La cuenta queda activa aquí, no al crearse: hasta que no confirma el
    // email no entra, así que un alta sin verificar es un lead basura. Este es
    // el evento que conviene optimizar en Meta.
    //
    // Solo CAPI: el clic llega desde el cliente de correo y puede ser otro
    // dispositivo, así que no hay navegador nuestro donde disparar el píxel.
    // Por eso la atribución se combina —cookies de esta request si las hay, y
    // si no las guardadas cuando sí había navegador—.
    async afterEmailVerification(verificado, request) {
      await reportarAlta(verificado, atribucionDeRequest(request));
    },
    async sendVerificationEmail({ user, url }) {
      await getTransport().send({
        to: user.email,
        from: "Cobra <soporte@micobra.es>",
        subject: "Confirma tu email para activar tu cuenta de Cobra",
        text: `Hola ${user.name},

Confirma que este es tu email para activar tu cuenta de Cobra:

${url}

Si no has creado esta cuenta, ignora este mensaje.
`,
        html: renderCobraEmail({
          preheader: "Un clic y tu cuenta queda activa.",
          eyebrow: "Bienvenido a Cobra",
          heading: `Hola ${user.name}: confirma tu email`,
          paragraphs: [
            "Confirma que esta dirección es tuya y tu cuenta queda activa. Es la dirección con la que tus clientes te responderán, así que tiene que ser de verdad.",
          ],
          cta: { label: "Confirmar y entrar", url },
          fallbackUrl: url,
          footer:
            "Recibes este correo porque se creó una cuenta en micobra.es con esta dirección. Si no has sido tú, ignóralo.",
        }),
      });
    },
  },
  user: {
    additionalFields: {
      senderName: {
        type: "string",
        required: false,
      },
      emailSignature: {
        type: "string",
        required: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // El alta es el ÚLTIMO momento en que existen a la vez el usuario y el
        // navegador que lo trajo: `_fbp`, `_fbc` y la cookie de campaña viajan
        // en esta request y aquí ya hay un id al que atarlas.
        //
        // Sin esto la atribución de reserva nunca se escribía —`/api/meta/track`
        // solo la guarda si hay sesión, y en el alta todavía no la hay—, así que
        // quien confirmaba el email desde otro dispositivo generaba un
        // `CompleteRegistration` sin atribuir a ningún anuncio.
        async after(creado, context) {
          const atribucion = atribucionDeHeaders(
            context?.headers ?? context?.request?.headers,
          );
          await guardarAtribucion(creado.id, atribucion);
          // Google entrega el email ya verificado: no habrá enlace de
          // activación ni `afterEmailVerification`, así que el alta se reporta
          // aquí o no se reporta nunca.
          if (creado.emailVerified) await reportarAlta(creado, atribucion);
          // Si este correo ya había pasado por la calculadora, el alta cierra
          // su embudo. Sin esta línea la tabla `leads` diría cuántos correos se
          // capturan pero no cuántos acaban en cuenta, que es lo único que
          // decide si la herramienta paga los anuncios.
          await marcarLeadConvertido(creado.email, creado.id);
        },
      },
    },
  },
  plugins: [
    // Alta sin contraseña para quien llega desde una herramienta pública. El
    // generador de burofax no puede pedir "nombre, contraseña y confirma el
    // correo" a alguien que acaba de rellenar doce campos: el enlace mágico
    // cuesta exactamente lo mismo que dejar el correo —un campo— y a cambio
    // deja una cuenta con sus datos dentro en vez de una fila en `leads`.
    magicLink({
      // 72 horas, no los 5 minutos por defecto: este enlace viaja en un correo
      // que la gente abre al día siguiente desde otro dispositivo, y caduca a
      // la vez que el borrador que va a reclamar. Es un enlace de sesión con
      // una vida larga, así que se emite solo hacia direcciones que acaban de
      // pedirlo y se consume en el primer uso.
      expiresIn: 72 * 60 * 60,
      rateLimit: { window: 3600, max: 5 },
      async sendMagicLink({ email, url, metadata }) {
        // El burofax manda su propio correo: lleva el PDF adjunto y habla de
        // los plazos legales de esa factura concreta, no de "entra en tu
        // cuenta". Se resuelve por metadata para que el día que haya un
        // segundo flujo sin contraseña cada uno tenga su texto.
        if (metadata?.flujo === "burofax" && metadata.claimToken) {
          const { enviarCorreoBurofax } = await import("@/lib/burofax/correo");
          await enviarCorreoBurofax(email, String(metadata.claimToken), url);
          return;
        }

        await getTransport().send({
          to: email,
          from: "Cobra <soporte@micobra.es>",
          subject: "Tu enlace para entrar en Cobra",
          text: `Entra en tu cuenta de Cobra con este enlace:\n\n${url}\n\nSi no lo has pedido tú, ignora este mensaje.\n`,
          html: renderCobraEmail({
            preheader: "Un clic y estás dentro.",
            eyebrow: "Acceso a Cobra",
            heading: "Entra en tu cuenta",
            paragraphs: [
              "Este enlace te deja dentro sin contraseña. Solo funciona una vez.",
            ],
            cta: { label: "Entrar en Cobra", url },
            fallbackUrl: url,
            footer:
              "Si no has pedido este enlace, ignora el mensaje: nadie ha entrado en tu cuenta.",
          }),
        });
      },
    }),
  ],
});
