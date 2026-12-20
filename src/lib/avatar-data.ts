import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The site's profile photo as a data URL, for the generated favicon and
// share images (src/app/icon.tsx, apple-icon.tsx, opengraph-image.tsx).
export async function avatarDataUrl() {
  const data = await readFile(join(process.cwd(), "public/images/avatar.jpg"), "base64");
  return `data:image/jpeg;base64,${data}`;
}
