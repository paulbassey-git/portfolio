import { ImageResponse } from "next/og";

import { avatarDataUrl } from "@/lib/avatar-data";

// Favicon: the profile photo, cropped to a circle.
export const size = { width: 128, height: 128 };
export const contentType = "image/png";

export default async function Icon() {
  const src = await avatarDataUrl();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex" }}>
        <img src={src} alt="" width={128} height={128} style={{ borderRadius: "50%", objectFit: "cover" }} />
      </div>
    ),
    size,
  );
}
