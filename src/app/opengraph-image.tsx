import { ImageResponse } from "next/og";

export const alt = "DOSEI – generating electricity from asphalt";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0a0a0a",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="220" height="220" viewBox="0 0 200 200" fill="#fff">
          <path d="M33 33H80V41H41V80H33Z" />
          <path d="M167 33H120V41H159V80H167Z" />
          <path d="M33 167H80V159H41V120H33Z" />
          <path d="M167 167H120V159H159V120H167Z" />
          <path d="M63 70H89L76 93Z" />
          <path d="M111 70H137L124 93Z" />
          <path d="M87 113H113L100 138Z" />
        </svg>
        <div
          style={{
            display: "flex",
            marginTop: 48,
            fontSize: 34,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#a3a3a3",
          }}
        >
          They can cut all the flowers
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 8,
            fontSize: 34,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#ffffff",
          }}
        >
          but they can’t stop spring
        </div>
      </div>
    ),
    { ...size }
  );
}