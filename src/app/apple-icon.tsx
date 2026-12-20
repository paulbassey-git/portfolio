import { ImageResponse } from "next/og";

import { avatarDataUrl } from "@/lib/avatar-data";

// Home-screen icon on iPhone/iPad: the profile photo (iOS rounds the corners).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const src = await avatarDataUrl();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex" }}>
        <img src={src} alt="" width={180} height={180} style={{ objectFit: "cover" }} />
      </div>
    ),
    size,
  );
}
