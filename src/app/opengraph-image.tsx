import { ImageResponse } from "next/og";

import { avatarDataUrl } from "@/lib/avatar-data";

// The card shown when the site's link is shared: the profile photo at its
// own sharp size, with the name and title, on the site's paper colour.
export const alt = "Paul Bassey — Product designer based in Lagos, NG";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const src = await avatarDataUrl();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 56,
          padding: "0 120px",
          background: "#fafaf8",
          color: "#111111",
        }}
      >
        <img src={src} alt="" width={256} height={256} style={{ borderRadius: "50%", objectFit: "cover" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2 }}>Paul Bassey</div>
          <div style={{ fontSize: 36, color: "#5f5f5b" }}>Product designer based in Lagos, NG</div>
        </div>
      </div>
    ),
    size,
  );
}
