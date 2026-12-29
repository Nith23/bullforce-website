// Where the request form goes.
const CONTACT = {
  whatsapp: "", // country code + number, digits only, e.g. "91XXXXXXXXXX"
  email: "info@bullforce.in"     // used only if whatsapp is empty
};

document.documentElement.classList.add("js");

// Mobile menu
const menuBtn = document.querySelector(".menu-btn");
const nav = document.getElementById("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
}
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

// Step tabs (arrow-key support); each tablist works on its own
const tabLists = [...document.querySelectorAll('[role="tablist"]')];
const tabsIn = (list) => [...list.querySelectorAll('[role="tab"]')];
function selectTab(tab) {
  for (const t of tabsIn(tab.parentElement)) {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  }
}
function nextTab(list) {
  const tabs = tabsIn(list);
  const at = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
  selectTab(tabs[(at + 1) % tabs.length]);
}
for (const list of tabLists) {
  const tabs = tabsIn(list);
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      selectTab(next);
      next.focus();
    });
  });
}

// Hero story: missing guard, reliever accepts, missed call covers the site
const story = [
  { ok: 38, bad: 1, note: "Arun not checked in", tag: "Missing", cls: "bad" },
  { ok: 38, bad: 1, note: "Kumar on the way", tag: "Coming", cls: "warn" },
  { ok: 39, bad: 0, note: "Kumar, missed call 8:21", tag: "Covered", cls: "ok" }
];
const screens = [...document.querySelectorAll("[data-state]")];
const play = document.getElementById("play");
let step = 0;
let timer = null;

function showStep(n) {
  step = n;
  const s = story[n];
  document.getElementById("n-ok").textContent = s.ok;
  document.getElementById("n-bad").textContent = s.bad;
  document.getElementById("row-note").textContent = s.note;
  const tag = document.getElementById("row-tag");
  tag.textContent = s.tag;
  tag.className = `tag ${s.cls}`;
  void tag.offsetWidth; // restart the stamp animation
  tag.classList.add("press");
  document.getElementById("row").classList.toggle("flash", n > 0);
  screens.forEach((el) => { el.hidden = Number(el.dataset.state) !== n; });
}

// Live motion: everything runs off one clock, only while on screen, with one pause button.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const visible = new Set();
const watcher = new IntersectionObserver((entries) => {
  for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
});
const loops = [];
function every(seconds, el, run) {
  watcher.observe(el);
  loops.push({ ticks: Math.round(seconds * 2), count: 0, el, run });
}
let playing = !still;
function tick() {
  if (!playing) return;
  for (const l of loops) {
    if (visible.has(l.el) && ++l.count % l.ticks === 0) l.run();
  }
}
setInterval(tick, 500);

function setPlaying(on) {
  playing = on;
  if (!on) document.querySelectorAll(".seq.wait").forEach((el) => el.classList.remove("wait"));
  play.textContent = on ? "Pause animations" : "Play animations";
}
play.hidden = false;
play.addEventListener("click", () => setPlaying(!playing));
setPlaying(playing);

// Hero board and phone
every(3, document.querySelector(".live"), () => showStep((step + 1) % story.length));

// Check-in feed
const feed = [
  "Murugan at Lakshmi Apartments, missed call 8:02",
  "Ravi at KK Nagar Textiles, missed call 7:58",
  "Airport Road Warehouse, marked by supervisor 7:58",
  "Selvam at City Hospital, app 8:01",
  "Prakash at Green Park Villas, missed call 8:04"
];
let feedAt = 0;
every(2, document.querySelector(".board"), () => {
  feedAt = (feedAt + 1) % feed.length;
  document.getElementById("feed").textContent = feed[feedAt];
});

// Step lists advance by themselves until the visitor picks a step
const chosen = new Set();
for (const list of tabLists) {
  for (const type of ["click", "keydown"]) list.addEventListener(type, () => chosen.add(list));
}
const noShow = document.querySelector(".demo .steps");
every(4, document.querySelector(".demo"), () => {
  if (!chosen.has(noShow)) nextTab(noShow);
});

// Month journey: lines in the open step appear one by one, then it moves on
const journey = document.querySelector(".journey");
const journeyList = journey.querySelector('[role="tablist"]');
let shown = 0;
let held = 0;
const lines = () => [...journey.querySelectorAll('[role="tabpanel"]:not([hidden]) .seq')];
function showLines(count) {
  lines().forEach((el, i) => el.classList.toggle("wait", i >= count));
}
function restart() {
  shown = playing ? 0 : lines().length;
  held = 0;
  showLines(shown);
}
for (const type of ["click", "keyup"]) journeyList.addEventListener(type, restart);
every(0.5, journey, () => {
  if (shown < lines().length) showLines(++shown);
  else if (!chosen.has(journeyList) && ++held >= 5) {
    nextTab(journeyList);
    restart();
  }
});

// Request form: a static site has no server, so the request opens in WhatsApp or email.
const form = document.getElementById("pilot-form");
const statusLine = document.getElementById("form-status");

const direct = document.getElementById("direct");
if (CONTACT.whatsapp || CONTACT.email) {
  const link = document.createElement("a");
  link.href = CONTACT.whatsapp ? `https://wa.me/${CONTACT.whatsapp}` : `mailto:${CONTACT.email}`;
  link.textContent = CONTACT.whatsapp ? `+${CONTACT.whatsapp} on WhatsApp` : CONTACT.email;
  direct.append("Or reach us directly: ", link);
  direct.hidden = false;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const message = [
    "I'd like a demo of Bull Force.",
    `Name: ${data.get("name")}`,
    `Agency: ${data.get("agency")}`,
    `Mobile: ${data.get("phone")}`,
    `Guards: ${data.get("guards")}`
  ].join("\n");

  if (CONTACT.whatsapp) {
    window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    statusLine.textContent = "WhatsApp is opening. Press send there to finish your request.";
  } else if (CONTACT.email) {
    location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Bull Force demo request")}&body=${encodeURIComponent(message)}`;
    statusLine.textContent = `Your email app is opening. Press send there to finish. Nothing opened? Write to ${CONTACT.email}.`;
  } else {
    statusLine.textContent = "Your request was not sent: contact details have not been set up on this site yet.";
  }
});
