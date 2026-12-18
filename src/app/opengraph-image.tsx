import { ImageResponse } from "next/og";

// Imagen social por defecto (1200×630): hasta ahora ninguna página declaraba
// og:image y los enlaces compartidos salían sin tarjeta. Al vivir en la raíz
// la heredan home y recursos; cada página puede sobrescribirla con la suya.
export const alt = "Cobra — Cobrar no debería ser tu trabajo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: "#12241c",
          color: "#edf1e7",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            fontSize: 28,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#8fa89a",
            fontFamily: "monospace",
          }}
        >
          Para autónomos y estudios en España
        </div>
        <div style={{ fontSize: 84, lineHeight: 1.05, marginTop: 32 }}>
          Cobrar no debería ser tu trabajo.
        </div>
        <div
          style={{
            fontSize: 34,
            lineHeight: 1.35,
            marginTop: 36,
            color: "rgba(237,241,231,0.75)",
            fontFamily: "sans-serif",
          }}
        >
          Recordatorios de pago automáticos, educados y en tu nombre, con los
          intereses de la Ley 3/2004.
        </div>
        <div
          style={{
            fontSize: 36,
            marginTop: 56,
            color: "#46a379",
            fontFamily: "sans-serif",
            fontWeight: 600,
          }}
        >
          Cobra · micobra.es
        </div>
      </div>
    ),
    size,
  );
}
