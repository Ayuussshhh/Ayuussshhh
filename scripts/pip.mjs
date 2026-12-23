// Pip: a plush seedling that grows with Ayush's GitHub contributions.
// Draws pip.svg and pip-narrow.svg from the public contribution calendar.
// The furry parts in art/ are 3D renders made with art/render.html. This script joins them
// like a puppet, adds a face, and picks a routine for today's mood. No dependencies; needs Node 18+.
//
//   node scripts/pip.mjs                                 live run, writes to out/
//   node scripts/pip.mjs --today=0 --hour=15 --out=tmp   preview another day

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";

const USER = "Ayuussshhh";
const TZ = "Asia/Kolkata";
const DAY = 864e5;

const INK = "#0c0d0c", SOFT = "#5f6059", BG = "#f7f5ef";

// ---------- data ----------

const headers = { "User-Agent": "profile-readme" };

async function fromGraphQL(token) {
  const query = `{user(login:"${USER}"){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST", headers: { ...headers, Authorization: `Bearer ${token}` }, body: JSON.stringify({ query }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GraphQL: ${res.status} ${JSON.stringify(json.errors ?? json)}`);
  const levels = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];
  return json.data.user.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount, level: levels.indexOf(d.contributionLevel) }));
}

// The same calendar as the public profile page, for runs without a token.
export function parseCalendar(html) {
  const tips = Object.fromEntries([...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)/g)].map((m) => [m[1], m[2]]));
  return [...html.matchAll(/<td[^>]*data-date="([^"]+)"[^>]*\bid="([^"]+)"[^>]*data-level="(\d)"/g)]
    .map(([, date, id, level]) => ({ date, count: parseInt(tips[id]?.replace(/,/g, "")) || 0, level: +level }));
}

async function loadDays() {
  const token = process.env.GITHUB_TOKEN;
  const days = token ? await fromGraphQL(token)
    : parseCalendar(await (await fetch(`https://github.com/users/${USER}/contributions`, { headers })).text());
  if (days.length < 300) throw new Error(`Expected a year of days, got ${days.length}`);
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

const isoDay = (t) => new Date(t).toLocaleDateString("en-CA", { timeZone: TZ });

// Everything the picture needs, from the raw calendar.
export function summarise(days, now, hour) {
  const today = isoDay(now);
  days = days.filter((d) => d.date <= today);
  if (days.at(-1).date < today) days = [...days, { date: today, count: 0, level: 0 }];
  const last = days.at(-1);
  let quiet = 0;
  while (quiet < days.length && !days.at(-1 - quiet).count) quiet++;
  const mood = last.count ? ["", "okay", "happy", "great", "blazing"][last.level] : hour < 9 ? "asleep" : "sad";
  return { today: last, quiet, mood };
}

// ---------- drawing ----------

// "Ayush" and "Agrawal" as outlines, 1000 units to the em, so they look the same everywhere.
const NAME = [
  "M514 -118H262L227 0H1L270 -716H511L780 0H549ZM467 -273 388 -530 310 -273ZM735 -519H945L1052 -173L1151 -519H1347L1142 36Q1106 130 1070 164Q1018 210 912 210Q869 210 779 199L764 60Q807 74 859 74Q894 74 916 58Q938 42 953 0ZM1905 0H1720V-84Q1678 -32 1636 -10Q1594 12 1532 12Q1450 12 1403 -37Q1357 -86 1357 -188V-519H1556V-233Q1556 -185 1575 -164Q1593 -144 1625 -144Q1661 -144 1684 -171Q1706 -198 1706 -269V-519H1905ZM1946 -144 2143 -162Q2155 -127 2177 -112Q2199 -97 2236 -97Q2276 -97 2298 -114Q2315 -126 2315 -146Q2315 -167 2292 -179Q2276 -187 2207 -199Q2103 -217 2063 -233Q2023 -248 1995 -285Q1968 -321 1968 -368Q1968 -419 1997 -457Q2027 -494 2079 -512Q2132 -530 2219 -530Q2312 -530 2356 -516Q2401 -502 2430 -472Q2460 -442 2479 -392L2291 -373Q2283 -398 2266 -410Q2243 -425 2210 -425Q2176 -425 2161 -413Q2145 -401 2145 -384Q2145 -365 2165 -355Q2184 -346 2250 -338Q2349 -327 2397 -307Q2446 -287 2471 -250Q2497 -212 2497 -168Q2497 -123 2470 -81Q2443 -38 2384 -13Q2326 12 2225 12Q2083 12 2023 -28Q1963 -69 1946 -144ZM2547 -716H2745V-452Q2786 -494 2826 -512Q2866 -530 2921 -530Q3002 -530 3048 -481Q3095 -432 3095 -330V0H2895V-285Q2895 -334 2877 -354Q2859 -375 2826 -375Q2790 -375 2768 -347Q2745 -320 2745 -249V0H2547Z",
  "M514 -118H262L227 0H1L270 -716H511L780 0H549ZM467 -273 388 -530 310 -273ZM1154 -519H1340V-29L1340 -6Q1340 43 1320 87Q1299 131 1264 159Q1230 186 1177 198Q1124 210 1056 210Q899 210 841 164Q783 117 783 38Q783 28 784 12L976 34Q984 61 999 71Q1021 86 1054 86Q1097 86 1118 63Q1140 40 1140 -17V-96Q1110 -61 1081 -45Q1035 -21 982 -21Q878 -21 814 -112Q768 -176 768 -282Q768 -403 827 -467Q886 -530 980 -530Q1041 -530 1080 -510Q1120 -489 1154 -442ZM967 -267Q967 -211 991 -184Q1015 -157 1054 -157Q1091 -157 1116 -185Q1141 -213 1141 -270Q1141 -326 1115 -356Q1088 -386 1050 -386Q1012 -386 989 -359Q967 -331 967 -267ZM1417 -519H1603V-434Q1630 -489 1658 -510Q1687 -530 1729 -530Q1773 -530 1825 -503L1764 -361Q1728 -376 1708 -376Q1669 -376 1647 -344Q1617 -298 1617 -174V0H1417ZM1995 -351 1805 -371Q1816 -420 1836 -449Q1856 -478 1894 -499Q1922 -514 1969 -522Q2017 -530 2073 -530Q2162 -530 2217 -520Q2271 -510 2307 -479Q2332 -457 2347 -416Q2362 -376 2362 -339V-110Q2362 -74 2366 -53Q2371 -32 2386 0H2200Q2189 -20 2185 -31Q2182 -41 2178 -63Q2139 -26 2101 -10Q2048 12 1978 12Q1886 12 1837 -31Q1789 -74 1789 -137Q1789 -196 1824 -234Q1859 -272 1952 -291Q2064 -313 2097 -323Q2130 -332 2167 -346Q2167 -383 2152 -397Q2137 -412 2099 -412Q2050 -412 2026 -396Q2007 -384 1995 -351ZM2167 -246Q2126 -231 2082 -220Q2021 -204 2005 -188Q1989 -172 1989 -152Q1989 -128 2005 -114Q2021 -99 2053 -99Q2086 -99 2115 -115Q2143 -131 2155 -154Q2167 -177 2167 -214ZM2377 -519H2570L2653 -192L2758 -519H2938L3047 -192L3131 -519H3321L3131 0H2954L2849 -312L2747 0H2570ZM3516 -351 3326 -371Q3337 -420 3357 -449Q3377 -478 3415 -499Q3442 -514 3490 -522Q3538 -530 3594 -530Q3683 -530 3737 -520Q3792 -510 3828 -479Q3853 -457 3868 -416Q3882 -376 3882 -339V-110Q3882 -74 3887 -53Q3892 -32 3907 0H3721Q3710 -20 3706 -31Q3703 -41 3699 -63Q3660 -26 3622 -10Q3569 12 3499 12Q3406 12 3358 -31Q3310 -74 3310 -137Q3310 -196 3345 -234Q3379 -272 3473 -291Q3585 -313 3618 -323Q3651 -332 3688 -346Q3688 -383 3673 -397Q3658 -412 3620 -412Q3571 -412 3546 -396Q3527 -384 3516 -351ZM3688 -246Q3647 -231 3603 -220Q3542 -204 3526 -188Q3509 -172 3509 -152Q3509 -128 3526 -114Q3542 -99 3574 -99Q3607 -99 3636 -115Q3664 -131 3676 -154Q3688 -177 3688 -214ZM3963 -716H4163V0H3963Z",
];

const text = (x, y, size, fill, body, more = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${body}</text>`;
const plural = (n, word) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;

// Faces sit on a 720 x 720 render, centred on 360, 340.
const bead = (x) => `<ellipse cx="${x}" cy="0" rx="17" ry="24" fill="url(#bead)"/><ellipse cx="${x - 5}" cy="-11" rx="5.500" ry="7" fill="#fff" opacity=".95"/><circle cx="${x + 6}" cy="10" r="2.800" fill="#fff" opacity=".45"/>`;
const arc = (x, up) => `<path class="ln" d="M${x - 19} ${up ? 6 : -4}q19 ${up ? -26 : 20} 38 0"/>`;
const EYES = {
  open: `<g class="blink">${bead(-60)}${bead(60)}</g>`,
  shut: arc(-60) + arc(60),
  joy: arc(-60, true) + arc(60, true),
};
const grin = (w, h) => `<path fill="${INK}" d="M${-w} 30q${w} 10 ${w * 2} 0q-1 ${h} ${-w} ${h}t${-w} ${-h}z"/><path fill="#ff7a70" d="M${-w * 0.55} ${30 + h * 0.72}q${w * 0.55} ${-h * 0.4} ${w * 1.1} 0q${-w * 0.2} ${h * 0.24} ${-w * 0.55} ${h * 0.24}t${-w * 0.55} ${-h * 0.24}z"/>`;
const FACE = {
  asleep: EYES.shut + `<ellipse cx="0" cy="42" rx="8" ry="9" fill="${INK}"/>`,
  sad: EYES.open + `<path class="ln thin" d="M-86-36l30-13M86-36l-30-13"/><path class="ln" d="M-17 53q17-19 34 0"/><path class="tear" fill="#69c1ff" d="M-66 30c11 15 13 27 0 27s-11-12 0-27z"/>`,
  okay: EYES.open + `<path class="ln" d="M-14 34q14 11 28 0"/>`,
  happy: EYES.open + `<path class="ln" d="M-22 32q22 24 44 0"/>`,
  great: EYES.open + grin(24, 32),
  blazing: EYES.joy + grin(30, 42),
};

export function says(s) {
  if (s.mood === "asleep") return ["Pip is asleep.", "No commits yet today."];
  if (s.mood === "sad") return s.quiet > 3 ? ["Pip is wilting.", `${s.quiet} days without a commit.`] : ["Pip is sad.", "No commits today."];
  return [{ okay: "Pip is sprouting.", happy: "Pip is growing.", great: "Pip is thriving.", blazing: "Pip is in bloom!" }[s.mood], `${plural(s.today.count, "contribution")} today.`];
}

// Where each render sits in Pip's 720 x 720 frame.
const PARTS = { sprout: [230, 10, 260, 240], left: [20, 360, 270, 180], right: [430, 360, 270, 180], body: [90, 170, 540, 540] };

// Arms are drawn straight out to the sides. --up is how far one is raised, in degrees,
// and --s mirrors it for the other side.
const CSS = `
text{font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}
.ln{fill:none;stroke:${INK};stroke-width:9;stroke-linecap:round;stroke-linejoin:round}.thin{stroke-width:7}
.left{--s:1;transform-origin:222px 448px}.right{--s:-1;transform-origin:498px 448px}
.arm{transform:rotate(calc(var(--s)*var(--up)))}
.squash,.lean{transform-origin:360px 690px}.sprout{transform-origin:360px 214px}
.shadow,.blink,.petal{transform-box:fill-box;transform-origin:center}
.blink{animation:blink 5.2s infinite}

.asleep .arm,.sad .arm{--up:-52deg}.okay .arm{--up:-34deg}.happy .arm,.great .arm{--up:-28deg}.happy .right,.great .right,.blazing .arm{--up:46deg}

.asleep .squash{animation:breathe 4.4s ease-in-out infinite}
.asleep .lean{animation:nod 8.8s ease-in-out infinite}
.asleep .arm{animation:rest 4.4s ease-in-out infinite}
.asleep .sprout{animation:sway 4.4s ease-in-out infinite alternate}
.zed{animation:zed 4.4s ease-out infinite}.z1{animation-delay:-2.9s}.z2{animation-delay:-1.5s}

.sad .squash{animation:sigh 6s ease-in-out infinite}
.sad .face{animation:down 6s ease-in-out infinite}
.sad .lean{animation:shake 6s ease-in-out infinite}
.sad .left{animation:wipe 6s ease-in-out infinite}.sad .right{animation:rest 6s ease-in-out infinite}
.sad .sprout{animation:sway 3s ease-in-out infinite alternate}
.tear{animation:tear 3s ease-in infinite}

.okay .squash{animation:breathe 3s ease-in-out infinite}
.okay .face{animation:look 8s ease-in-out infinite}
.okay .lean{animation:lean 8s ease-in-out infinite}
.okay .right{animation:hello 8s ease-in-out infinite}.okay .left{animation:rest 3s ease-in-out infinite}
.okay .sprout{animation:sway 1.5s ease-in-out infinite alternate}

.happy .jump{animation:hop 7s linear infinite}.happy .shadow{animation:hopshade 7s linear infinite}.happy .squash{animation:hopsquash 7s ease-in-out infinite}
.happy .face{animation:look 7s ease-in-out infinite}
.happy .lean{animation:lean 7s ease-in-out infinite}
.happy .right{animation:wave .9s ease-in-out infinite alternate}.happy .left{animation:swing .9s ease-in-out infinite alternate}
.happy .sprout{animation:sway .9s ease-in-out infinite alternate}

.great .jump{animation:hop 3.6s linear infinite}.great .shadow{animation:hopshade 3.6s linear infinite}.great .squash{animation:hopsquash 3.6s ease-in-out infinite}
.great .face{animation:look 7.2s ease-in-out infinite}
.great .lean{animation:dance 1.2s ease-in-out infinite alternate}
.great .right{animation:wave .45s ease-in-out infinite alternate}.great .left{animation:swing .6s ease-in-out infinite alternate}
.great .sprout{animation:sway .6s ease-in-out infinite alternate}

.blazing .jump{animation:leap 1.5s linear infinite}.blazing .shadow{animation:leapshade 1.5s linear infinite}.blazing .squash{animation:leapsquash 1.5s ease-in-out infinite}
.blazing .lean{animation:dance 1.5s ease-in-out infinite alternate}
.blazing .arm{animation:cheer .375s ease-in-out infinite alternate}
.blazing .sprout{animation:sway .75s ease-in-out infinite alternate}
.petal{opacity:0;animation:petal 5s linear infinite}.p1{animation-delay:-1.2s}.p2{animation-delay:-2.5s}.p3{animation-delay:-3.7s}

@keyframes blink{0%,46%,50%,92%,96%,100%{transform:scaleY(1)}48%,94%{transform:scaleY(.06)}}
@keyframes breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.025,.965)}}
@keyframes nod{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(3deg)}}
@keyframes rest{0%,100%{transform:rotate(calc(var(--s)*var(--up)))}50%{transform:rotate(calc(var(--s)*(var(--up) + 7deg)))}}
@keyframes sway{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
@keyframes sigh{0%,100%{transform:scale(1,1)}25%{transform:scale(.985,1.025)}60%,80%{transform:scale(1.045,.925)}}
@keyframes down{0%,30%,100%{transform:translate(0,2px)}55%,85%{transform:translate(-6px,20px)}}
@keyframes shake{0%,60%,100%{transform:rotate(0)}68%{transform:rotate(-2.500deg)}76%{transform:rotate(2.500deg)}84%{transform:rotate(-2deg)}92%{transform:rotate(1deg)}}
@keyframes wipe{0%,100%{transform:rotate(-52deg)}50%{transform:rotate(-44deg)}}
@keyframes look{0%,12%,48%,56%,92%,100%{transform:translate(0,0)}20%,40%{transform:translate(-24px,-3px)}64%,84%{transform:translate(24px,-7px)}}
@keyframes lean{0%,12%,48%,56%,92%,100%{transform:rotate(0)}20%,40%{transform:rotate(-3.500deg)}64%,84%{transform:rotate(3.500deg)}}
@keyframes hello{0%,54%,94%,100%{transform:rotate(34deg)}62%,74%,86%{transform:rotate(-50deg)}68%,80%{transform:rotate(-20deg)}}
@keyframes wave{from{transform:rotate(-14deg)}to{transform:rotate(-52deg)}}
@keyframes swing{from{transform:rotate(-36deg)}to{transform:rotate(-14deg)}}
@keyframes cheer{from{transform:rotate(calc(var(--s)*12deg))}to{transform:rotate(calc(var(--s)*50deg))}}
@keyframes dance{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes hop{0%,8%,28%,36%,56%,100%{transform:translateY(0)}13%,23%{transform:translateY(-26px)}18%{transform:translateY(-34px)}41%,51%{transform:translateY(-26px)}46%{transform:translateY(-34px)}}
@keyframes hopsquash{0%,60%,100%{transform:scale(1,1)}6%,30%{transform:scale(1.06,.92)}14%,42%{transform:scale(.965,1.045)}34%,57%{transform:scale(1.06,.92)}}
@keyframes hopshade{0%,8%,28%,36%,56%,100%{transform:scale(1)}18%,46%{transform:scale(.8);opacity:.6}}
@keyframes leap{0%,16%,74%,100%{transform:translateY(0)}27%,63%{transform:translateY(-44px)}36%,54%{transform:translateY(-58px)}45%{transform:translateY(-62px)}}
@keyframes leapsquash{0%,100%{transform:scale(1.02,.98)}12%{transform:scale(1.09,.88)}26%{transform:scale(.94,1.07)}45%{transform:scale(1,1)}66%{transform:scale(.96,1.05)}80%{transform:scale(1.09,.88)}}
@keyframes leapshade{0%,16%,74%,100%{transform:scale(1.04)}45%{transform:scale(.68);opacity:.5}}
@keyframes tear{0%{opacity:0;transform:translateY(-8px)}25%{opacity:1}100%{opacity:0;transform:translateY(64px)}}
@keyframes zed{0%{opacity:0;transform:translate(-14px,24px)}30%,65%{opacity:1}100%{opacity:0;transform:translate(10px,-24px)}}
@keyframes petal{0%{opacity:0;transform:translate(0,-40px) rotate(0)}12%,80%{opacity:1}50%{transform:translate(34px,250px) rotate(200deg)}100%{opacity:0;transform:translate(-14px,560px) rotate(420deg)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`.replace(/\n/g, "");

// `art` holds today's renders as data URIs: images on GitHub can't load other files.
export function render(s, art, narrow = false) {
  const L = narrow
    ? { W: 480, H: 700, x: 36, name: 96, px: 80, py: 304, size: 376, lx: 36, ly: 308 }
    : { W: 880, H: 460, x: 52, name: 160, px: 484, py: 58, size: 392, lx: 452, ly: 58 };
  const [l1, l2] = says(s), e = L.name;
  const label = `Ayush Agrawal. I build software that knows when it isn't sure. ${l1} ${l2}`;
  const part = (name, cls) => { const [x, y, w, h] = PARTS[name]; return `<image class="${cls}" href="${art[name]}" x="${x}" y="${y}" width="${w}" height="${h}"/>`; };
  const zeds = s.mood === "asleep" ? [0, 1, 2].map((i) => `<text class="zed z${i}" x="${500 + i * 46}" y="${168 - i * 44}" font-size="${40 + i * 14}" font-weight="800" fill="${INK}">z</text>`).join("") : "";
  const petals = s.mood === "blazing" ? [[640, 20], [570, -10], [672, 70], [560, 60]].map(([x, y], i) => `<ellipse class="petal p${i}" cx="${x}" cy="${y}" rx="15" ry="9" fill="#ff8f7f"/>`).join("") : "";
  // A short hand-drawn line from the caption towards Pip.
  const lead = `M${L.lx + 34} ${L.ly + 34}q4 32 38 46`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.W} ${L.H}" width="${L.W}" height="${L.H}" role="img" aria-label="${label}"><title>${label}</title><style>${CSS}</style>` +
    `<defs><radialGradient id="ground"><stop stop-color="#3b3626" stop-opacity=".42"/><stop offset=".55" stop-color="#3b3626" stop-opacity=".15"/><stop offset="1" stop-color="#3b3626" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="bead" cx=".38" cy=".25" r=".9"><stop stop-color="#45484a"/><stop offset=".45" stop-color="#121313"/><stop offset="1" stop-color="#000"/></radialGradient>` +
    `<radialGradient id="blush"><stop stop-color="#ff6f6b" stop-opacity=".62"/><stop offset="1" stop-color="#ff6f6b" stop-opacity="0"/></radialGradient></defs>` +
    `<g class="${s.mood}"><rect width="${L.W}" height="${L.H}" rx="20" fill="${BG}"/>` +
    NAME.map((d, i) => `<path fill="${INK}" transform="translate(${L.x - 4} ${e + i * 82}) scale(.094)" d="${d}"/>`).join("") +
    text(L.x, e + 132, 23, INK, "I build software that knows", 'font-weight="500"') + text(L.x, e + 162, 23, INK, "when it isn't sure.", 'font-weight="500"') +
    text(L.lx, L.ly, 17, INK, l1, 'font-weight="700"') + text(L.lx, L.ly + 21, 15, SOFT, l2) +
    `<path d="${lead}" fill="none" stroke="${INK}" stroke-width="1.600" stroke-linecap="round"/>` +
    `<g transform="translate(${L.px} ${L.py}) scale(${L.size / 720})"><ellipse class="shadow" cx="360" cy="692" rx="215" ry="26" fill="url(#ground)"/>` +
    `<g class="jump"><g class="lean"><g class="squash">${part("sprout", "sprout")}${part("left", "arm left")}${part("right", "arm right")}${part("body", "body")}` +
    `<g class="face"><g transform="translate(360 334) scale(1.16)"><ellipse cx="-104" cy="34" rx="30" ry="21" fill="url(#blush)"/><ellipse cx="104" cy="34" rx="30" ry="21" fill="url(#blush)"/>${FACE[s.mood]}</g></g>` +
    `</g></g></g>${zeds}${petals}</g></g></svg>\n`;
}

async function main() {
  const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1];
  const now = Date.now(), out = arg("out") ?? "out";
  const hour = +(arg("hour") ?? new Date(now).toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: TZ }));
  let days = await loadDays();
  if (arg("today")) {
    const count = +arg("today"), date = isoDay(now);
    const level = +(arg("level") ?? (count ? 1 : 0));
    days = [...days.filter((d) => d.date < date), { date, count, level }];
  }
  const s = summarise(days, now, hour);
  await mkdir(out, { recursive: true });
  const art = {};
  for (const name of Object.keys(PARTS)) {
    const file = fileURLToPath(new URL(`../art/${s.today.level}-${name}.webp`, import.meta.url));
    art[name] = `data:image/webp;base64,${(await readFile(file)).toString("base64")}`;
  }
  await writeFile(`${out}/pip.svg`, render(s, art));
  await writeFile(`${out}/pip-narrow.svg`, render(s, art, true));
  console.log(`${s.mood}: ${plural(s.today.count, "contribution")} today (level ${s.today.level})`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
