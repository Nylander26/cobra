import type { MetadataRoute } from "next";

// Crawlers de IA y buscadores con IA: acceso explícito a la superficie
// pública. Cobra quiere ser encontrado y citado por ChatGPT, Claude,
// Perplexity, Gemini y compañía, así que se les permite en vez de
// bloquearles (algunos, como Google-Extended o Applebot-Extended, solo
// gobiernan el uso para entrenar/responder: sin regla explícita heredan
// la genérica, pero declararlo evita que un cambio futuro los cierre).
const CRAWLERS_IA = [
  "GPTBot", // OpenAI: entrenamiento
  "OAI-SearchBot", // OpenAI: índice de búsqueda de ChatGPT
  "ChatGPT-User", // OpenAI: visitas a petición del usuario
  "ClaudeBot", // Anthropic
  "anthropic-ai", // Anthropic (nombre antiguo)
  "PerplexityBot", // Perplexity
  "Google-Extended", // Google: Gemini / AI Overviews
  "CCBot", // Common Crawl
  "Applebot-Extended", // Apple Intelligence
  "Bytespider", // ByteDance
  "meta-externalagent", // Meta AI
];

// Superficie privada o con token: nada que indexar, tampoco para IA.
const PRIVADO = ["/dashboard", "/api/", "/pagada/", "/onboarding/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVADO,
      },
      {
        userAgent: CRAWLERS_IA,
        allow: "/",
        disallow: PRIVADO,
      },
    ],
    sitemap: "https://micobra.es/sitemap.xml",
  };
}
