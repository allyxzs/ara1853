import type { Result } from "./core.ts";
export function chartSvg(res: Result): string {
  const mx = Math.max(1, ...res.rows.map(r => Math.abs(r.value)));
  const h = 100 + res.rows.length * 52;
  let out = `<svg xmlns="http://www.w3.org/2000/svg" width="920" height="${h}" viewBox="0 0 920 ${h}">` +
    `<rect width="920" height="${h}" fill="#0a1420"/>` +
    `<text x="24" y="40" fill="#ffffff" font-family="sans-serif" font-size="21" font-weight="bold">ARA 1853 — Driving hours per leg</text>`;
  res.rows.forEach((r, i) => {
    const y = 70 + i * 52, bw = Math.floor(560 * Math.abs(r.value) / mx);
    out += `<text x="24" y="${y + 20}" fill="#dbeafe" font-family="sans-serif" font-size="15">${r.label}</text>` +
      `<rect x="250" y="${y}" width="${bw}" height="30" rx="9" fill="#94a3b8"/>` +
      `<text x="${262 + bw}" y="${y + 21}" fill="#e8f1f8" font-family="sans-serif" font-size="15">${r.value}</text>`;
  });
  return out + "</svg>\n";
}
