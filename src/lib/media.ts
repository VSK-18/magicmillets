// Every brand photo goes through this helper. Today the files are still
// served by the old site; to self-host them, copy them into public/images
// and set NEXT_PUBLIC_MEDIA_BASE=/images (or change the default below).
export const MEDIA_BASE = process.env.NEXT_PUBLIC_MEDIA_BASE ?? "https://www.magicmillets.com/images";

export function media(file: string) {
  return `${MEDIA_BASE}/${file}`;
}
