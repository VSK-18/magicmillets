// Outline of the 500g bhagar pouch, measured from the five pack photos
// (public/images/products-500g-1…5.jpg). All five share one die-cut: wide
// crimped seals at the top and bottom, and a body that pinches in at the
// sides where the film puffs out.
//
// Each row: [y, centre x, half width], in photo pixels. The half width is
// inset by a couple of pixels so no white backdrop shows at the edge.

export const PACK_PHOTO = { width: 460, height: 600 };

export const PACK_ROWS: ReadonlyArray<readonly [number, number, number]> = [
  [29, 227.0, 207.5],
  [39, 227.2, 206.7],
  [49, 228.0, 205.2],
  [59, 228.8, 203.3],
  [69, 229.7, 201.8],
  [79, 230.3, 199.8],
  [89, 231.5, 196.7],
  [99, 232.5, 192.3],
  [109, 232.2, 188.0],
  [119, 230.3, 184.5],
  [129, 227.8, 181.7],
  [139, 226.3, 179.5],
  [149, 226.2, 178.0],
  [159, 226.7, 177.5],
  [169, 227.0, 177.5],
  [179, 226.8, 177.3],
  [189, 226.7, 176.8],
  [199, 226.5, 176.3],
  [209, 226.7, 175.8],
  [219, 226.8, 175.7],
  [229, 227.3, 175.5],
  [239, 227.7, 175.5],
  [249, 228.2, 175.3],
  [259, 228.3, 175.2],
  [269, 228.5, 175.0],
  [279, 228.7, 174.8],
  [289, 228.8, 174.7],
  [299, 229.0, 174.5],
  [309, 229.2, 174.3],
  [319, 229.2, 174.0],
  [329, 229.2, 173.7],
  [339, 229.0, 173.5],
  [349, 228.8, 173.3],
  [359, 228.7, 173.2],
  [369, 228.5, 172.7],
  [379, 228.3, 172.2],
  [389, 228.0, 171.8],
  [399, 227.5, 172.0],
  [409, 227.3, 172.8],
  [419, 227.3, 173.8],
  [429, 227.8, 175.3],
  [439, 228.3, 176.8],
  [449, 229.2, 178.7],
  [459, 229.0, 181.2],
  [469, 227.7, 184.5],
  [479, 226.2, 187.7],
  [489, 225.3, 190.2],
  [499, 225.7, 191.8],
  [509, 225.8, 193.7],
  [519, 226.3, 195.8],
  [529, 226.7, 198.5],
  [539, 226.7, 202.2],
  [549, 226.3, 204.8],
  [559, 226.0, 206.5],
];

/** Centre and half width of the pouch at photo row y, interpolated between rows. */
export function outlineAt(y: number): [number, number] {
  const rows = PACK_ROWS;
  if (y <= rows[0][0]) return [rows[0][1], rows[0][2]];
  for (let i = 1; i < rows.length; i++) {
    const [y1, c1, w1] = rows[i];
    if (y <= y1) {
      const [y0, c0, w0] = rows[i - 1];
      const t = (y - y0) / (y1 - y0);
      return [c0 + (c1 - c0) * t, w0 + (w1 - w0) * t];
    }
  }
  const last = rows[rows.length - 1];
  return [last[1], last[2]];
}

/** The pouch outline as a CSS clip-path, to cut a pack photo out of its white backdrop. */
export const PACK_CLIP_PATH = (() => {
  const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;
  const { width, height } = PACK_PHOTO;
  const left = PACK_ROWS.map(([y, c, w]) => `${pct(c - w, width)} ${pct(y, height)}`);
  const right = [...PACK_ROWS].reverse().map(([y, c, w]) => `${pct(c + w, width)} ${pct(y, height)}`);
  return `polygon(${[...left, ...right].join(", ")})`;
})();
