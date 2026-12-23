// Rummage: the raccoon on Ayush's profile.
// Reads public pushes from the GitHub API, draws assets/rummage*.svg and refreshes
// the generated blocks in README.md. No dependencies; needs Node 18+.
//
//   node scripts/rummage.mjs                     live run
//   node scripts/rummage.mjs --mood=asleep --out=tmp   preview a mood without touching the README

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const USER = "Ayuussshhh";
const PROFILE_REPO = `${USER}/${USER}`;
const HOUR = 36e5;

// The README table. Order comes from each repo's latest push.
const PROJECTS = [
  { repo: "Keystones-Lab/hunch", name: "Hunch", url: "https://github.com/Keystones-Lab/hunch",
    what: "Finds a file on your Windows PC from a phrase you remember, then pastes it into the app you're using. Runs offline." },
  { repo: `${USER}/Payment_agents`, name: "Mandate", url: `https://github.com/${USER}/Payment_agents`,
    what: "An AI agent prepares a cart. A deterministic policy decides whether it gets paid." },
  { repo: "Keystones-Lab/Schema-risk", name: "SchemaRisk", url: "https://github.com/Keystones-Lab/Schema-risk",
    what: "Catches PostgreSQL migrations that would lock or break a production table." },
  { repo: `${USER}/ETAI-hackathon`, name: "PromptGuard", url: `https://github.com/${USER}/ETAI-hackathon`,
    what: "A prompt-injection firewall that sits between untrusted documents and an AI agent." },
];

const LANGS = {
  rs: ["Rust", "#dea584"], py: ["Python", "#6ba4d8"], ts: ["TypeScript", "#5b9be0"], tsx: ["TypeScript", "#5b9be0"],
  js: ["JavaScript", "#f1e05a"], jsx: ["JavaScript", "#f1e05a"], mjs: ["JavaScript", "#f1e05a"],
  html: ["HTML", "#f0714a"], css: ["CSS", "#a986d9"], java: ["Java", "#d08a35"], kt: ["Kotlin", "#b38cff"],
  go: ["Go", "#4cc3e0"], php: ["PHP", "#8f97c9"], sql: ["SQL", "#e8a13a"], c: ["C", "#a5a5a5"], cpp: ["C++", "#f3719b"],
  sh: ["Shell", "#89e051"], ps1: ["PowerShell", "#6f9fd8"], md: ["Markdown", "#9fb4c8"],
};

// ---------- data ----------

async function api(path) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "profile-readme" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw Object.assign(new Error(`GET ${path} -> ${res.status}`), { status: res.status });
  return res.json();
}

export function mainLanguage(files = []) {
  const totals = {};
  for (const f of files) {
    const ext = f.filename.split(".").pop().toLowerCase();
    if (LANGS[ext]) totals[ext] = (totals[ext] ?? 0) + f.changes;
  }
  return Object.entries(totals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function moodFor(pushedAt, now) {
  const hours = (now - new Date(pushedAt)) / HOUR;
  return hours < 24 ? "digging" : hours < 96 ? "break" : "asleep";
}

async function loadPushes() {
  const events = [];
  for (let page = 1; page <= 3; page++) {
    const batch = await api(`/users/${USER}/events/public?per_page=100&page=${page}`);
    events.push(...batch);
    if (batch.length < 100) break;
  }
  return events
    .filter((e) => e.type === "PushEvent" && e.repo.name !== PROFILE_REPO)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

async function describe(pushes) {
  for (const p of pushes.slice(0, 8)) {
    try {
      const c = await api(`/repos/${p.repo.name}/commits/${p.payload.head}`);
      return {
        repo: p.repo.name, branch: p.payload.ref.replace("refs/heads/", ""), pushedAt: p.created_at,
        message: c.commit.message.split("\n")[0], additions: c.stats.additions, deletions: c.stats.deletions,
        ext: mainLanguage(c.files),
      };
    } catch (err) {
      // The branch or repo may be gone since the push. Try the one before it.
      if (![404, 409, 422].includes(err.status)) throw err;
    }
  }
  return null;
}

// ---------- pixel art ----------

const INK = { g: "#949b9f", d: "#555d63", w: "#f1efe6", k: "#1b2024", p: "#c98f8b", n: "#07090b", l: "#d3ff4d", c: "#33393e" };
const PX = 7;

// Left half of the head; the right half is its mirror image.
const HEAD = [
  "..ddd........",
  ".dgggd.......",
  ".dgppgd......",
  ".dgpppgdggggg",
  ".dggppggggggd",
  "..dggggggggdd",
  "..gggggggggdd",
  ".gggwwwwwggdd",
  ".gwwwkkkkkwgd",
  "ggwkkkkkkkkwd",
  "gwwkkkkkkkkww",
  "gwkkkkkkkkkww",
  "gwkkkkkkkkwww",
  ".gwwkkkkkwwww",
  ".ggwwwwwwwwnn",
  "..ggwwwwwwwnn",
  "...ggwwwwwwwn",
  ".....ggwwwnnw",
  ".......ggwwww",
];
const BODY = [
  "......ggggggg",
  ".....gggggwww",
  "....ggggggwww",
  "....gggggwwww",
  "...ggggggwwww",
  "...ggggggwwww",
  "...ggggggwwww",
];
const TAIL = [
  "...dddd..",
  "..dkkkkd.",
  ".dkkkkkkd",
  ".kkkkkkkk",
  ".gggggggg",
  ".gggggggg",
  ".kkkkkkk.",
  ".kkkkkkk.",
  "ggggggg..",
  "ggggggg..",
  "kkkkkkk..",
  "kkkkkkk..",
  "ggggggg..",
  "ggggggg..",
];
const PAW = ["cccccc", "cccccc", "ckckck"];
const ARM = [".cccc.", "cccccc", "cccccc", ".cccc.", ".dddd.", ".gggg.", ".gggg.", ".gggg.", "..gggg", "..gggg", "...ggg"];
const MUG = [".wwwwww..", ".wllllwww", ".wllllw.w", ".wllllwww", ".wwwwww.."];
const ZED = ["llll", "..l.", ".l..", "llll"];

const mirror = (rows) => rows.map((r) => r + [...r].reverse().join(""));

export function sprite(rows, x, y, px = PX) {
  const paths = {};
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; ) {
      let n = 1;
      while (row[i + n] === row[i]) n++;
      if (row[i] !== ".") (paths[row[i]] ??= []).push(`M${x + i * px} ${y + j * px}h${n * px}v${px}h${-n * px}z`);
      i += n;
    }
  });
  return Object.entries(paths).map(([k, d]) => `<path fill="${INK[k]}" d="${d.join("")}"/>`).join("");
}

const box = (x, y, w, h, fill, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;

function paper(ext, x, y, more = "") {
  const color = LANGS[ext]?.[1] ?? "#d3ff4d";
  return `<g ${more}><path fill="#f1efe6" d="M${x} ${y}h42v14h14v56h-56z"/><path fill="#b9b8ae" d="M${x + 42} ${y}v14h14z"/>` +
    box(x, y + 24, 56, 22, color) +
    `<text x="${x + 28}" y="${y + 40}" text-anchor="middle" class="m" font-size="14" font-weight="700" fill="#07090b">.${esc(ext ?? "txt")}</text>` +
    box(x + 9, y + 54, 38, 4, "#c9c8be") + `</g>`;
}

// ---------- scene ----------

const esc = (s) => String(s).replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

export function wrap(text, width, maxLines) {
  const lines = [""];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (next.length <= width || !lines.at(-1)) lines[lines.length - 1] = next;
    else lines.push(word);
  }
  const out = lines.slice(0, maxLines).map((l) => clip(l, width));
  if (lines.length > maxLines) out[maxLines - 1] = clip(`${out[maxLines - 1]} …`, width).replace(/\s*…$/, "…");
  return out;
}

const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const repoName = (full) => full.split("/")[1];
const LINE = { digging: "Digging through", break: "Taking a break from", asleep: "Asleep on" };

// The "+ - #" texture from ayushhh.me.
function texture(w, h) {
  let out = "";
  for (let r = 0; r * 18 < h; r++) {
    let row = "";
    for (let c = 0; c * 12 < w; c++) {
      const v = Math.sin(c * 0.31 + r * 0.5) + Math.cos(r * 0.62 - c * 0.17);
      row += v > 1.35 ? "#" : v > 0.75 ? "+" : v > 0.35 ? "-" : "\u00a0";
    }
    out += `<text x="0" y="${r * 18 + 14}" textLength="${row.length * 12}" class="m${r % 3 ? "" : " tw"}" font-size="12" fill="#2f3a14">${row}</text>`;
  }
  return out;
}

function raccoon(s) {
  const X = 599, asleep = s.mood === "asleep", top = asleep ? 104 : 62;
  const eyes = asleep
    ? [X + 5 * PX, X + 18 * PX].map((x) => box(x, top + 11 * PX, 3 * PX, 4, INK.g)).join("")
    : [X + 6 * PX, X + 18 * PX].map((x) =>
        box(x, top + 10 * PX, 14, 14, INK.l) + box(x + 7, top + 10 * PX, 7, 7, "#fff") +
        (s.mood === "break" ? box(x, top + 10 * PX, 14, 6, INK.k) : "") +
        box(x, top + 10 * PX, 14, 14, INK.k, 'class="blink"')).join("");

  const sheets = Math.min(s.weekPushes, 14);
  const pile = Array.from({ length: sheets }, (_, i) =>
    box(488 + ((i * 5) % 9), 322 - i * 9, 56, 7, i % 4 === 3 ? "#d3ff4d" : i % 2 ? "#d6d4c8" : "#f1efe6")).join("");

  const label = clip(repoName(s.repo), 20);
  const drawer = box(572, 222, 236, 14, "#3b4a12") + box(564, 236, 252, 94, "#1b230a", 'stroke="#d3ff4d" stroke-width="3"') +
    box(590, 256, 200, 32, "#d3ff4d") +
    `<text x="690" y="278" text-anchor="middle" class="m" font-size="${label.length > 16 ? 15 : 18}" font-weight="700" fill="#07090b">${esc(label)}</text>` +
    box(664, 302, 52, 8, "#d3ff4d");

  const flying = s.mood === "digging"
    ? [0, 1, 2].map((i) => paper(s.ext, 640 + i * 24, 190, `class="fly f${i}"`)).join("") : "";
  const paws = sprite(PAW, 606, 218) + (s.mood === "asleep" ? sprite(PAW, 732, 218) : "");
  const prop = {
    digging: `<g class="hold">${paper(s.ext, 790, 88)}${sprite(ARM, 776, 152)}</g>`,
    break: sprite(PAW, 728, 218) + sprite(MUG, 738, 187) +
      [0, 1].map((i) => box(752 + i * 16, 168, 5, 12, "#f1efe6", `class="steam s${i}"`)).join(""),
    asleep: [0, 1, 2].map((i) => `<g class="zed z${i}">${sprite(ZED, 770 + i * 24, 96 - i * 28, 4 + i)}</g>`).join(""),
  }[s.mood];

  return `<rect x="470" y="329" width="376" height="3" fill="#3b4a12"/>${pile}` +
    `<g class="tail">${sprite(s.mood === "digging" ? TAIL.map((r) => [...r].reverse().join("")) : TAIL, s.mood === "digging" ? 556 : 772, 136)}</g>` +
    `${sprite(mirror(BODY), X, 186)}${flying}` +
    `<g class="head">${sprite(mirror(HEAD), X, top)}${eyes}</g>` +
    `${drawer}${paws}${prop}`;
}

const CSS = `
.m{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.s{font-family:Newsreader,Georgia,'Times New Roman',serif}
.blink{opacity:0;animation:blink 5s steps(1) infinite}
.head{animation:bob 1.2s steps(1) infinite}
.asleep .head{animation-duration:4s}.break .head{animation-duration:3s}
.tail{transform-box:fill-box;transform-origin:50% 100%;animation:swish 1.6s ease-in-out infinite alternate}
.asleep .tail{animation-duration:5s}
.hold{animation:hold 1.2s steps(1) infinite}
.fly{transform-box:fill-box;transform-origin:center;opacity:0;animation:fly 3.6s cubic-bezier(.2,.6,.5,1) infinite}
.f1{animation-delay:1.2s}.f2{animation-delay:2.4s}
.steam{animation:steam 2.4s ease-out infinite}.s1{animation-delay:1.2s}
.zed{opacity:0;animation:zed 4.5s ease-out infinite}.z1{animation-delay:.8s}.z2{animation-delay:1.6s}
.tw{animation:tw 4s ease-in-out infinite alternate}
@keyframes blink{0%,94%{opacity:0}95%,98%{opacity:1}}
@keyframes bob{0%{transform:translateY(0)}50%{transform:translateY(4px)}}
@keyframes hold{0%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes swish{from{transform:rotate(-5deg)}to{transform:rotate(7deg)}}
@keyframes fly{0%{opacity:0;transform:translate(0,40px)}12%{opacity:1}70%{opacity:1}100%{opacity:0;transform:translate(-150px,-150px) rotate(-200deg)}}
@keyframes steam{0%{opacity:0;transform:translateY(8px)}40%{opacity:.8}100%{opacity:0;transform:translateY(-22px)}}
@keyframes zed{0%{opacity:0;transform:translateY(12px)}30%,70%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}
@keyframes tw{from{opacity:.35}to{opacity:1}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.zed{opacity:1}}
`.replace(/\n/g, "");

export const altText = (s) =>
  `Rummage, a pixel-art raccoon. ${LINE[s.mood]} ${repoName(s.repo)}. Latest commit: ${s.message}`;

export function render(s, narrow = false) {
  const W = narrow ? 480 : 880, H = narrow ? 610 : 380;
  const left = narrow ? 28 : 44, name = clip(repoName(s.repo), 24);
  const size = name.length > 18 ? 34 : name.length > 12 ? 44 : 60;
  const msg = wrap(s.message, narrow ? 42 : 40, 3);
  const y0 = narrow ? 58 : 92, my = y0 + 104;
  const fy = my + msg.length * 24 + 16;
  const n = (v) => v.toLocaleString("en-US");
  const facts = [clip(s.branch, 24), day(s.pushedAt)].join("  ·  ");
  const pushes = `${s.weekPushes} ${s.weekPushes === 1 ? "push" : "pushes"} in the last 7 days`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(altText(s))}">` +
    `<style>${CSS}</style><defs><clipPath id="c"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>` +
    `<g clip-path="url(#c)" class="${s.mood}">${box(0, 0, W, H, "#07090b")}` +
    `<g transform="translate(${narrow ? 0 : 460} ${narrow ? 306 : 0})">${texture(narrow ? W : W - 460, narrow ? H - 306 : H)}</g>` +
    `<text x="${left}" y="${y0}" class="s" font-size="28" fill="#b9bab0">${LINE[s.mood]}</text>` +
    `<text x="${left - 2}" y="${y0 + 58}" class="s" font-size="${size}" fill="#f1efe6">${esc(name)}</text>` +
    msg.map((l, i) => `<text x="${left}" y="${my + i * 24}" class="m" font-size="16" fill="#d3ff4d">${esc(l)}</text>`).join("") +
    `<text x="${left}" y="${fy}" class="m" font-size="14" fill="#a3a69c">${esc(facts)}</text>` +
    `<text x="${left}" y="${fy + 24}" class="m" font-size="14" fill="#a3a69c"><tspan fill="#8fe388">+${n(s.additions)}</tspan> <tspan fill="#ff8f7d">−${n(s.deletions)}</tspan>${s.ext ? `  ·  mostly ${LANGS[s.ext][0]}` : ""}</text>` +
    `<text x="${left}" y="${fy + 48}" class="m" font-size="14" fill="#a3a69c">${pushes}</text>` +
    `<g transform="translate(${narrow ? -418 : 0} ${narrow ? 250 : 0})">${raccoon(s)}</g></g></svg>\n`;
}

// ---------- README ----------

export function replaceBlock(readme, id, body) {
  const re = new RegExp(`(<!-- ${id}:start -->)[\\s\\S]*?(<!-- ${id}:end -->)`);
  if (!re.test(readme)) throw new Error(`README.md is missing the ${id} markers`);
  return readme.replace(re, (_, a, b) => `${a}\n${body}\n${b}`);
}

const picture = (s) => `<picture>
  <source media="(max-width: 600px)" srcset="./assets/rummage-narrow.svg">
  <img src="./assets/rummage.svg" width="100%" alt="${esc(altText(s))}">
</picture>`;

async function projectTable() {
  const rows = await Promise.all(PROJECTS.map(async (p) => ({ ...p, pushed: (await api(`/repos/${p.repo}`)).pushed_at })));
  rows.sort((a, b) => b.pushed.localeCompare(a.pushed));
  return ["| Project | What it does | Last push |", "| :-- | :-- | :-- |",
    ...rows.map((p) => `| **[${p.name}](${p.url})** | ${p.what} | ${day(p.pushed).replaceAll(" ", "&nbsp;")} |`)].join("\n");
}

async function main() {
  const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1];
  const now = Date.now(), out = arg("out") ?? "assets";
  const pushes = await loadPushes();
  // GitHub drops events after about 30 days, so remember the last push we saw.
  const latest = (await describe(pushes)) ?? JSON.parse(await readFile("assets/last-push.json", "utf8"));
  const state = {
    ...latest, mood: arg("mood") ?? moodFor(latest.pushedAt, now),
    weekPushes: pushes.filter((p) => now - new Date(p.created_at) < 7 * 24 * HOUR).length,
  };
  await mkdir(out, { recursive: true });
  await writeFile(`${out}/rummage.svg`, render(state));
  await writeFile(`${out}/rummage-narrow.svg`, render(state, true));
  if (out === "assets") {
    await writeFile("assets/last-push.json", JSON.stringify(latest, null, 2) + "\n");
    let readme = await readFile("README.md", "utf8");
    readme = replaceBlock(readme, "rummage", picture(state));
    readme = replaceBlock(readme, "projects", await projectTable());
    await writeFile("README.md", readme);
  }
  console.log(`${state.mood}: ${state.repo}@${state.branch} (${state.ext}), ${state.weekPushes} pushes this week`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
