import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#000",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 200 200" fill="#fff">
          <path d="M33 33H80V41H41V80H33Z" />
          <path d="M167 33H120V41H159V80H167Z" />
          <path d="M33 167H80V159H41V120H33Z" />
          <path d="M167 167H120V159H159V120H167Z" />
          <path d="M63 70H89L76 93Z" />
          <path d="M111 70H137L124 93Z" />
          <path d="M87 113H113L100 138Z" />
        </svg>
      </div>
    ),
    { ...size }
  );
}