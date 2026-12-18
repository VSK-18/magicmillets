// Every brand photo goes through this helper. The files live in
// public/images, copied from the old site.
const MEDIA_BASE = "/images";

export function media(file: string) {
  return `${MEDIA_BASE}/${file}`;
}
