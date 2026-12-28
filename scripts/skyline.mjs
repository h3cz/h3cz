// Draws the last year of public GitHub contributions as a Chicago skyline.
// One building per week: height is the week's total, lit windows are its active days.
// Usage: GITHUB_TOKEN=... node scripts/skyline.mjs out.svg
import { writeFileSync } from "node:fs";

const user = "h3cz";
const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json", "User-Agent": "profile-skyline" },
  body: JSON.stringify({
    query: `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount date}}}}}}`,
    variables: { u: user },
  }),
});
const json = await res.json();
const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
if (!res.ok || !cal?.weeks?.length) throw new Error(`No contribution data: ${res.status} ${JSON.stringify(json.errors ?? json.message ?? "")}`);

const weeks = cal.weeks.slice(-53).map(({ contributionDays: d }) => ({
  total: d.reduce((n, x) => n + x.contributionCount, 0),
  active: d.filter((x) => x.contributionCount > 0).length,
  days: d.length,
  start: d[0].date,
}));
const activeDays = weeks.reduce((n, w) => n + w.active, 0);
const best = weeks.reduce((a, b) => (b.total > a.total ? b : a));

// Same picture for the same data: a tiny seeded generator instead of Math.random.
let seed = 312;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const W = 1200, H = 360, ground = 306, slot = (W - 40) / weeks.length;
const height = (n) => (n ? 22 + 168 * Math.sqrt(n / best.total) : 8);
const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const fmt = (n) => n.toLocaleString("en-US");

let sky = "", city = "", months = "", lastMonth = "", lastX = -99;
for (let i = 0; i < 60; i++) sky += `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * 170).toFixed(0)}" r="${(0.6 + rnd()).toFixed(1)}" class="t" style="animation-delay:-${(rnd() * 6).toFixed(1)}s"/>`;

weeks.forEach((w, i) => {
  const x = 20 + i * slot, bw = slot - 2.5, h = height(w.total), y = ground - h;
  const top = w === best;
  let b = `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#${top ? "hot" : "b" + (i % 3)})"/>`;
  if (top) b += `<path d="M${(x + bw * 0.3).toFixed(1)} ${y.toFixed(1)}v-26M${(x + bw * 0.7).toFixed(1)} ${y.toFixed(1)}v-26" stroke="#ff9be6" stroke-width="1.6"/>`;
  else if (h > 70 && i % 4 === 0) b += `<path d="M${(x + bw / 2).toFixed(1)} ${y.toFixed(1)}v-11" stroke="#7a4fd0" stroke-width="1.4"/>`;
  for (let wy = y + 7; wy < ground - 6; wy += 9)
    for (let c = 0; c < 3; c++) {
      const lit = rnd() < (w.active / w.days) * 0.75, blink = lit && rnd() < 0.12;
      b += `<rect x="${(x + 3 + c * ((bw - 6) / 3 + 0.4)).toFixed(1)}" y="${wy.toFixed(1)}" width="3.4" height="4" fill="${lit ? "#ffd98a" : "#1b1036"}"${blink ? ` class="k" style="animation-delay:-${(rnd() * 8).toFixed(1)}s"` : ""}/>`;
    }
  city += `<g class="g" style="animation-delay:${(i * 0.025).toFixed(2)}s"><title>Week of ${day(w.start)}: ${fmt(w.total)} contributions</title>${b}</g>`;
  const m = new Date(`${w.start}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  if (m !== lastMonth && x - lastX > 40 && i > 0 && i < weeks.length - 1) {
    months += `<text x="${x.toFixed(0)}" y="326" class="m">${m}</text>`;
    lastX = x;
  }
  lastMonth = m;
});

// Four six-pointed stars, like the flag.
const star = (cx, cy, r) => `<path d="${Array.from({ length: 12 }, (_, k) => { const a = (Math.PI / 6) * k - Math.PI / 2, q = k % 2 ? r * 0.42 : r; return `${k ? "L" : "M"}${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`; }).join("")}Z" fill="#e4143c"/>`;
const stars = [0, 1, 2, 3].map((i) => star(1052 + i * 36, 40, 13)).join("");
const label = `${fmt(cal.totalContributions)} contributions across ${activeDays} active days in the last year. Busiest week: ${day(best.start)}, with ${fmt(best.total)}.`;

writeFileSync(process.argv[2], `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">
<style>text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.h{font-size:31px;font-weight:700;fill:#f6f1ff}.p{font-size:19px;fill:#b9a9dc}.m{font-size:14px;fill:#8b7da8}
.t{fill:#fff;opacity:.5;animation:t 6s ease-in-out infinite}@keyframes t{50%{opacity:.08}}.k{animation:k 8s steps(1) infinite}@keyframes k{0%,60%{opacity:1}70%{opacity:.1}85%{opacity:1}}
.g{animation:g .7s cubic-bezier(.2,.9,.3,1) both;transform-origin:0 ${ground}px}@keyframes g{from{transform:scaleY(0)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs><linearGradient id="n" x2="0" y2="1"><stop stop-color="#0a0716"/><stop offset=".62" stop-color="#2a124f"/><stop offset=".85" stop-color="#8a2a7d"/></linearGradient>
<linearGradient id="b0" x2="0" y2="1"><stop stop-color="#5a35a8"/><stop offset="1" stop-color="#1a0e35"/></linearGradient><linearGradient id="b1" x2="0" y2="1"><stop stop-color="#47298a"/><stop offset="1" stop-color="#160b2e"/></linearGradient><linearGradient id="b2" x2="0" y2="1"><stop stop-color="#6b3fc4"/><stop offset="1" stop-color="#1d103b"/></linearGradient><linearGradient id="hot" x2="0" y2="1"><stop stop-color="#ff7ad9"/><stop offset="1" stop-color="#4a1c86"/></linearGradient><clipPath id="r"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
<g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="url(#n)"/>${sky}${city}<rect y="${ground}" width="${W}" height="${H - ground}" fill="#0b0817"/><path d="M0 ${ground}h${W}" stroke="#62d8ff" stroke-width="2" opacity=".8"/>${months}
<text x="24" y="44" class="h">${fmt(cal.totalContributions)} contributions this past year</text><text x="24" y="72" class="p">${activeDays} active days. Tallest tower: week of ${day(best.start)}, ${fmt(best.total)}.</text>${stars}
<text x="24" y="347" class="m">One building per week. Taller means more contributions, more lit windows means more active days.</text></g></svg>
`);
console.log(label);
