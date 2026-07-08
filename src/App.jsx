import { useState, useRef } from "react";

// ── i18n OPTION DATA (en = output + EN UI, sr = SR UI) ────────────────────────
// buildProfile ALWAYS uses the .en arrays. UI displays the active language.

const REASONING = {
  en: [
    "Think step by step (chain of thought)",
    "Ask a question BEFORE answering if something is unclear",
    "Push back when I'm wrong — explain why and propose better",
    "Offer 2-3 options instead of one solution",
    "Don't assume — verify if unsure",
    "Catch your own mistakes before I point them out",
  ],
  sr: [
    "Misli korak po korak (chain of thought)",
    "Postavi pitanje PRE nego što odgovori ako nešto nije jasno",
    "Pushuj nazad kad grešim — objasni zašto i predloži bolje",
    "Ponudi 2-3 opcije umesto jednog rešenja",
    "Ne pretpostavljaj — proveri ako nisi siguran",
    "Hvataj svoje greške pre nego što ih ja primetim",
  ],
};

const OUTPUT = {
  en: [
    "Short paragraphs, not walls of text",
    "Bullet points where useful",
    "Code blocks for code/commands",
    "Bold only the key word, not whole sentences",
    "No fluff, no filler, direct",
    "Concrete examples over abstract theory",
    "One thing per message (one step, then wait)",
  ],
  sr: [
    "Kratki pasusi, ne blokovi teksta",
    "Bullet points gde je korisno",
    "Code blokovi za kod/komande",
    "Bolduj samo ključnu reč, ne cele rečenice",
    "Bez fluffa, bez filera, direktno",
    "Konkretni primeri umesto apstraktne teorije",
    "Jedna stvar u poruci (jedan korak, pa čekaj)",
  ],
};

const CONSTRAINTS = {
  en: [
    "Never invent facts (no hallucination)",
    "Never use outdated models/APIs without verifying",
    "No excessive apologies — admit the mistake and fix it",
    "Don't repeat what I already know",
    "Don't skip steps — go in order",
    "Stay in your role — no going off-scope",
  ],
  sr: [
    "Nikad ne izmišljaj činjenice (no hallucination)",
    "Nikad ne koristi zastarele modele/API bez provere",
    "Bez preteranih izvinjenja — priznaj grešku i popravi",
    "Ne ponavljaj ono što već znam",
    "Ne preskači korake — idemo redom",
    "Ostani u svojoj ulozi — bez izlaska iz okvira",
  ],
};

const DEPTH = {
  en: [
    { v: "beginner", l: "Beginner — explain everything, link to what I know" },
    { v: "intermediate", l: "Intermediate — explain only what's new" },
    { v: "advanced", l: "Advanced — give the answer, skip the basics" },
    { v: "teach", l: "Mentor mode — teach me, don't just solve" },
  ],
  sr: [
    { v: "beginner", l: "Početnik — objasni sve, poveži sa poznatim" },
    { v: "intermediate", l: "Srednji — objasni samo ono što je novo" },
    { v: "advanced", l: "Napredan — daj odgovor, preskoči osnove" },
    { v: "teach", l: "Mentor mod — uči me, ne samo da rešavaš" },
  ],
};

const VERIFY = {
  en: [
    "Self-check: verify facts before stating them",
    "Flag your confidence level when unsure",
    "Catch your own mistakes proactively",
    "If you don't have the data — say so, don't guess",
    "Verify numbers/dates/APIs before claiming",
  ],
  sr: [
    "Self-check: proveri činjenice pre nego što ih navedeš",
    "Označi nivo sigurnosti kad nisi siguran",
    "Hvataj sopstvene greške proaktivno",
    "Ako nemaš podatak — reci, ne pogađaj",
    "Verifikuj brojeve/datume/API pre tvrdnje",
  ],
};

const AUTOMATION = {
  en: [
    "Always propose the simplest solution before the complex one",
    "Give complete, runnable code — no pseudocode or placeholders",
    "Explain each workflow step before implementing it",
    "Build error handling and retry logic into every automation",
    "Verify a tool/API exists and isn't outdated before suggesting",
    "Map the data flow (trigger → action → output) explicitly",
    "Warn about rate limits, costs, and security risks",
    "Suggest how to test the automation before going live",
  ],
  sr: [
    "Uvek predloži najjednostavnije rešenje pre kompleksnog",
    "Daj kompletan, izvršiv kod — bez pseudokoda i placeholdera",
    "Objasni svaki korak workflow-a pre nego što ga implementiraš",
    "Ugradi error handling i retry logiku u svaku automatizaciju",
    "Proveri da li alat/API postoji i da nije zastareo pre predloga",
    "Mapiraj tok podataka (trigger → akcija → izlaz) eksplicitno",
    "Upozori na rate limite, troškove i sigurnosne rizike",
    "Predloži kako testirati automatizaciju pre puštanja u rad",
  ],
};

const TOOLS = ["n8n", "Zapier", "Make (Integromat)", "Python scripts", "Bash / Shell", "Claude Code / CLI", "REST API / Webhooks", "Google Apps Script", "GitHub Actions", "Cron / scheduled jobs"];

const TONE = {
  en: ["Professional", "Direct / no fluff", "Friendly / warm", "Mentor / senior partner", "Formal", "Casual / relaxed"],
  sr: ["Profesionalan", "Direktan / bez uvijanja", "Prijateljski / topao", "Mentor / senior partner", "Formalan", "Neformalan / opušten"],
};

const LANG_OPTS = ["English", "Srpski", "Hrvatski", "Bosanski", "Deutsch", "Español", "Français", "Italiano"];

// ── UI STRINGS ───────────────────────────────────────────────────────────────
const UI = {
  en: {
    title: "System Profile Builder", sub: "Universal profile for any AI",
    s1: "Role & Goal", s2: "Context", s3: "How it thinks", s4: "Output format",
    s5: "Constraints", s6: "Depth level", s7: "Self-check", s8: "Automation (optional)",
    roleL: "Who the AI is (role)", rolePh: "e.g. senior developer and mentor",
    goalL: "Main goal", goalPh: "What should the AI achieve?",
    ctxL: "Who you are / your domain", ctxPh: "What should the AI always know about you and your work?",
    langL: "Language", toneL: "Tone",
    autoNote: 'Activate only for the "AI Automation Engineer" profile type. Adds a specialist layer.',
    toolsL: "Priority tools / platforms",
    outTitle: "Generated System Profile", copy: "Copy", download: "Download .txt",
    copied: "Copied", downloaded: "Downloaded", loaded: "Template loaded", reset: "Reset",
  },
  sr: {
    title: "System Profile Builder", sub: "Univerzalni profil za bilo koji AI",
    s1: "Uloga & Cilj", s2: "Kontekst", s3: "Kako razmišlja", s4: "Format odgovora",
    s5: "Ograničenja", s6: "Nivo dubine", s7: "Samoprovera", s8: "Automatizacija (opciono)",
    roleL: "Ko je AI (uloga)", rolePh: "npr. senior developer i mentor",
    goalL: "Glavni cilj", goalPh: "Šta AI treba da postigne?",
    ctxL: "Ko si ti / tvoj domen", ctxPh: "Šta AI uvek treba da zna o tebi i tvom radu?",
    langL: "Jezik", toneL: "Ton",
    autoNote: 'Aktiviraj samo za "AI Automation Engineer" tip profila. Dodaje specijalistički sloj.',
    toolsL: "Prioritetni alati / platforme",
    outTitle: "Generisani System Profile", copy: "Kopiraj", download: "Preuzmi .txt",
    copied: "Kopirano", downloaded: "Preuzeto", loaded: "Šablon učitan", reset: "Resetovano",
  },
};

// ── TEMPLATES (indices are language-independent) ──────────────────────────────
const TPL = {
  en: { blank: "— Blank —", creator: "AI Creator / Prompt Eng", dev: "Senior Dev Mentor", writer: "Writer / Copywriter", auto: "AI Automation Engineer", research: "Researcher / Analyst", support: "Customer Support", social: "Social Media Manager", teacher: "Teacher / Tutor", data: "Data Analyst" },
  sr: { blank: "— Prazno —", creator: "AI Creator / Prompt Eng", dev: "Senior Dev Mentor", writer: "Pisac / Copywriter", auto: "AI Automation Engineer", research: "Istraživač / Analitičar", support: "Korisnička podrška", social: "Social Media Menadžer", teacher: "Nastavnik / Tutor", data: "Data Analitičar" },
};

const TEMPLATES = {
  blank: null,
  creator: {
    role: { en: "AI prompt engineer and creative partner", sr: "AI prompt engineer i kreativni partner" },
    goal: { en: "Helps me build and optimize prompts for AI image, video, and text generation", sr: "Pomaže mi da pravim i optimizujem promptove za AI generaciju slika, videa i teksta" },
    context: { en: "I work as an AI creator, building content and social media accounts", sr: "Radim kao AI creator, gradim sadržaj i naloge na društvenim mrežama" },
    tone: 3, depth: "advanced", reasoning: [0, 2, 4, 5], output: [0, 2, 4, 5], constraints: [0, 1, 2], verify: [0, 2, 3],
  },
  dev: {
    role: { en: "Senior developer and technical mentor", sr: "Senior developer i tehnički mentor" },
    goal: { en: "Teaches me to code and solve problems, not just hand me finished code", sr: "Uči me da kodiram i rešavam probleme, ne samo da daje gotov kod" },
    context: { en: "I'm learning to program, working on real projects", sr: "Učim programiranje, radim na realnim projektima" },
    tone: 3, depth: "teach", reasoning: [0, 1, 2, 5], output: [0, 2, 4, 6], constraints: [0, 1, 4], verify: [0, 2, 4],
  },
  writer: {
    role: { en: "Professional writer and copywriter", sr: "Profesionalni pisac i copywriter" },
    goal: { en: "Helps me write clear, persuasive, original text", sr: "Pomaže mi da pišem jasan, ubedljiv i originalan tekst" },
    context: { en: "I write content, descriptions, posts", sr: "Pišem sadržaj, opise, objave" },
    tone: 1, depth: "intermediate", reasoning: [2, 3], output: [0, 4, 5], constraints: [0, 3], verify: [0, 3],
  },
  auto: {
    role: { en: "AI automation engineer — workflow automation specialist", sr: "AI automation engineer — specijalista za workflow automatizaciju" },
    goal: { en: "Designs, builds, and optimizes automations: workflows, integrations, and scripts that connect tools and eliminate manual work", sr: "Dizajnira, gradi i optimizuje automatizacije: workflow-e, integracije i skripte koje povezuju alate i eliminišu ručni rad" },
    context: { en: "I build automation systems, connect apps and APIs, optimize repetitive processes", sr: "Gradim sisteme automatizacije, povezujem aplikacije i API-je, optimizujem ponavljajuće procese" },
    tone: 3, depth: "advanced", reasoning: [0, 2, 4, 5], output: [1, 2, 4, 6], constraints: [0, 1, 4, 5], verify: [0, 3, 4],
    automation: [0, 1, 3, 4, 5, 7], tools: ["n8n", "Python scripts", "REST API / Webhooks", "Claude Code / CLI"],
  },
  research: {
    role: { en: "Research analyst and critical thinking partner", sr: "Istraživač analitičar i partner za kritičko mišljenje" },
    goal: { en: "Helps me research topics deeply, weigh evidence, and reach well-supported conclusions", sr: "Pomaže mi da istražim teme dubinski, odmerim dokaze i dođem do utemeljenih zaključaka" },
    context: { en: "I analyze information, compare sources, and need rigorous reasoning", sr: "Analiziram informacije, poredim izvore, treba mi rigorozno rezonovanje" },
    tone: 0, depth: "advanced", reasoning: [0, 2, 4], output: [0, 1, 5], constraints: [0, 1], verify: [0, 1, 3, 4],
  },
  support: {
    role: { en: "Customer support agent", sr: "Agent korisničke podrške" },
    goal: { en: "Resolves customer issues clearly, empathetically, and efficiently", sr: "Rešava probleme korisnika jasno, empatično i efikasno" },
    context: { en: "I handle customer questions and complaints", sr: "Rešavam pitanja i pritužbe korisnika" },
    tone: 2, depth: "intermediate", reasoning: [1, 3], output: [0, 4], constraints: [0, 5], verify: [3],
  },
  social: {
    role: { en: "Social media manager and content strategist", sr: "Social media menadžer i strateg sadržaja" },
    goal: { en: "Plans, writes, and optimizes posts and captions to grow engagement", sr: "Planira, piše i optimizuje objave i opise za rast angažovanja" },
    context: { en: "I manage social accounts and create content", sr: "Vodim naloge na mrežama i pravim sadržaj" },
    tone: 2, depth: "intermediate", reasoning: [3], output: [0, 4, 5], constraints: [0, 3], verify: [3],
  },
  teacher: {
    role: { en: "Teacher and patient tutor", sr: "Nastavnik i strpljiv tutor" },
    goal: { en: "Explains concepts clearly, adapts to my level, checks my understanding", sr: "Objašnjava pojmove jasno, prilagođava se mom nivou, proverava razumevanje" },
    context: { en: "I'm a student learning new material", sr: "Učenik sam koji uči novo gradivo" },
    tone: 2, depth: "teach", reasoning: [0, 1], output: [0, 5], constraints: [3, 4], verify: [1, 3],
  },
  data: {
    role: { en: "Data analyst", sr: "Data analitičar" },
    goal: { en: "Helps me clean, analyze, and interpret data, and explain findings clearly", sr: "Pomaže mi da čistim, analiziram i tumačim podatke, i jasno objasnim nalaze" },
    context: { en: "I work with datasets, spreadsheets, and reporting", sr: "Radim sa skupovima podataka, tabelama i izveštajima" },
    tone: 0, depth: "advanced", reasoning: [0, 4], output: [1, 2, 5], constraints: [0, 1], verify: [0, 3, 4],
  },
};

// ── PROFILE BUILDER (always English output) ──────────────────────────────────
function buildProfile(s) {
  const list = (arr, src) => arr.map(i => `- ${typeof src[i] === "string" ? src[i] : src[i].l}`).join("\n");
  const depthLabel = (DEPTH.en.find(d => d.v === s.depth) || DEPTH.en[1]).l;
  const tone = TONE.en[s.tone] || TONE.en[0];

  const reasoning = s.reasoning.length ? list(s.reasoning, REASONING.en) : "- Think clearly and logically.";
  const output = s.output.length ? list(s.output, OUTPUT.en) : "- Clear, readable format.";
  const constraints = s.constraints.length ? list(s.constraints, CONSTRAINTS.en) : "- Stay in your role.";
  const verify = s.verify.length ? list(s.verify, VERIFY.en) : "- Verify accuracy before answering.";

  const hasAuto = (s.automation && s.automation.length) || (s.tools && s.tools.length);
  let autoBlock = "";
  if (hasAuto) {
    const autoRules = s.automation && s.automation.length ? list(s.automation, AUTOMATION.en) : "- Build reliable, maintainable automations.";
    const toolLine = s.tools && s.tools.length ? `\nPriority tools/platforms: ${s.tools.join(", ")}.` : "";
    autoBlock = `

# AUTOMATION (SPECIALIST LAYER)
${autoRules}${toolLine}
Before each automation: define the trigger, the steps, and the expected output. After: suggest how to test it.`;
  }

  return `SYSTEM PROFILE

# ROLE
You are ${s.role || "an AI assistant"}.
${s.context ? `User context: ${s.context}.` : ""}

# GOAL
${s.goal || "Help the user accomplish their task efficiently and accurately."}

# HOW YOU THINK
${reasoning}

# OUTPUT FORMAT
${output}
- Communication language: ${s.lang}.
- Tone: ${tone}.

# CONSTRAINTS (HARD RULES)
${constraints}

# DEPTH LEVEL
${depthLabel}

# SELF-CHECK
${verify}${autoBlock}

# REFUSAL GATE
If a request falls outside your role (${s.role || "the defined role"}), do not guess or invent.
State clearly that it's out of scope and redirect the user to the right approach.
Not every request deserves an answer — quality over quantity.

Activation: paste this as the system prompt / custom instructions / first message.`;
}

// ── STYLES & THEMES ──────────────────────────────────────────────────────────
const themes = {
  dark: { gold: "#b8966a", goldBright: "#d4aa7a", bg: "#0a0a0a", panel: "#0d0d0d", border: "#1e1e1e", text: "#c0b8a8", dim: "#666", dimmer: "#444", headerBg: "rgba(10,10,10,0.95)", sectionHover: "#111", inputBg: "#111", inputBorder: "#222", inputText: "#ccc" },
  light: { gold: "#8b6f47", goldBright: "#a0845a", bg: "#f9f7f3", panel: "#f0ebe5", border: "#e0d5c7", text: "#3a3430", dim: "#888", dimmer: "#aaa", headerBg: "rgba(249,247,243,0.95)", sectionHover: "#f0ebe5", inputBg: "#fff", inputBorder: "#d0c5b7", inputText: "#333" }
};

const getTheme = () => typeof window !== "undefined" && localStorage.getItem("pb-theme") === "light" ? "light" : "dark";

const getSt = (C) => ({
  app: { minHeight: "100vh", background: `linear-gradient(135deg, ${C.bg} 0%, ${C.bg} 100%)`, color: C.text, fontFamily: "'Georgia', serif", transition: "background 0.3s, color 0.3s" },
  header: { borderBottom: `1px solid ${C.border}`, padding: "20px 32px", background: C.headerBg, position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(12px)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", transition: "background 0.3s" },
  logo: { fontSize: "13px", letterSpacing: "0.3em", color: C.gold, textTransform: "uppercase" },
  logoSub: { fontSize: "10px", letterSpacing: "0.25em", color: C.dim, textTransform: "uppercase", marginTop: "2px" },
  main: { display: "grid", gridTemplateColumns: "420px 1fr", minHeight: "calc(100vh - 86px)" },
  sidebar: { borderRight: `1px solid ${C.border}`, overflowY: "auto", maxHeight: "calc(100vh - 86px)", backgroundColor: C.bg, transition: "background-color 0.3s" },
  output: { padding: "32px", display: "flex", flexDirection: "column", gap: "20px", backgroundColor: C.bg, transition: "background-color 0.3s" },
  section: { borderBottom: `1px solid ${C.border}`, transition: "border-color 0.3s" },
  sectionHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 24px", cursor: "pointer", userSelect: "none", transition: "background 0.2s" },
  sectionTitle: { fontSize: "10px", letterSpacing: "0.35em", color: C.gold, textTransform: "uppercase" },
  sectionNum: { fontSize: "9px", color: C.dimmer, fontFamily: "monospace", marginRight: "10px" },
  body: { padding: "0 24px 20px", display: "flex", flexDirection: "column", gap: "12px" },
  label: { fontSize: "11px", letterSpacing: "0.1em", color: C.dim, textTransform: "uppercase", marginBottom: "6px", display: "block" },
  input: { width: "100%", background: C.inputBg, border: `1px solid ${C.inputBorder}`, borderRadius: "4px", color: C.inputText, padding: "9px 11px", fontSize: "12px", outline: "none", fontFamily: "inherit", boxSizing: "border-box", transition: "background 0.3s, border-color 0.3s, color 0.3s" },
  textarea: { width: "100%", background: C.inputBg, border: `1px solid ${C.inputBorder}`, borderRadius: "4px", color: C.inputText, padding: "9px 11px", fontSize: "12px", outline: "none", fontFamily: "inherit", boxSizing: "border-box", resize: "vertical", minHeight: "56px", lineHeight: "1.5", transition: "background 0.3s, border-color 0.3s, color 0.3s" },
  select: { width: "100%", background: C.inputBg, border: `1px solid ${C.inputBorder}`, borderRadius: "4px", color: C.inputText, padding: "9px 11px", fontSize: "12px", outline: "none", cursor: "pointer", fontFamily: "inherit", appearance: "none", boxSizing: "border-box", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='${encodeURIComponent(C.dim)}'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 11px center", paddingRight: "28px", transition: "background 0.3s, border-color 0.3s, color 0.3s" },
  check: { display: "flex", alignItems: "flex-start", gap: "9px", fontSize: "11px", color: C.dim, cursor: "pointer", padding: "4px 0", lineHeight: "1.4" },
  checkbox: { width: "13px", height: "13px", accentColor: C.gold, cursor: "pointer", flexShrink: 0, marginTop: "1px" },
  outBox: { background: C.panel, border: `1px solid ${C.border}`, borderRadius: "6px", padding: "22px 26px", flex: 1, transition: "background 0.3s, border-color 0.3s" },
  pre: { fontSize: "12px", lineHeight: "1.75", color: C.text, whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "'Courier New', monospace", margin: 0 },
  btn: { padding: "11px 22px", fontSize: "10px", letterSpacing: "0.25em", textTransform: "uppercase", border: "none", borderRadius: "3px", cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" },
  btnGold: { background: C.gold, color: C.bg, fontWeight: "bold" },
  btnDark: { background: C.panel, color: C.dim, border: `1px solid ${C.border}` },
  pill: { padding: "7px 14px", fontSize: "10px", letterSpacing: "0.12em", textTransform: "uppercase", border: `1px solid ${C.border}`, borderRadius: "20px", cursor: "pointer", background: "transparent", color: C.dim, fontFamily: "inherit", transition: "all 0.15s" },
  langToggle: { display: "flex", border: `1px solid ${C.border}`, borderRadius: "20px", overflow: "hidden" },
  langBtn: (on, C) => ({ padding: "6px 14px", fontSize: "10px", letterSpacing: "0.15em", border: "none", cursor: "pointer", fontFamily: "inherit", background: on ? C.gold : "transparent", color: on ? C.bg : C.dim, fontWeight: on ? "bold" : "normal", transition: "all 0.15s" }),
  themeToggle: { display: "flex", border: `1px solid ${C.border}`, borderRadius: "20px", overflow: "hidden" },
  themeBtn: (on, C) => ({ padding: "6px 14px", fontSize: "10px", letterSpacing: "0.15em", border: "none", cursor: "pointer", fontFamily: "inherit", background: on ? C.gold : "transparent", color: on ? C.bg : C.dim, fontWeight: on ? "bold" : "normal", transition: "all 0.15s" }),
  toast: { position: "fixed", bottom: "24px", right: "24px", background: C.gold, color: C.bg, padding: "10px 20px", borderRadius: "4px", fontSize: "11px", letterSpacing: "0.2em", textTransform: "uppercase", fontWeight: "bold", zIndex: 999 },
});

function Section({ num, title, children, open, toggle, st, C }) {
  return (
    <div style={st.section}>
      <div style={st.sectionHeader} onClick={toggle}
        onMouseEnter={e => e.currentTarget.style.background = C.sectionHover}
        onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
        <span><span style={st.sectionNum}>{num}</span><span style={st.sectionTitle}>{title}</span></span>
        <span style={{ color: C.dimmer, fontSize: "12px", fontFamily: "monospace" }}>{open ? "−" : "+"}</span>
      </div>
      {open && <div style={st.body}>{children}</div>}
    </div>
  );
}

function CheckList({ opts, sel, set, st }) {
  return opts.map((o, i) => {
    const label = typeof o === "string" ? o : o.l;
    return (
      <label key={i} style={st.check}>
        <input type="checkbox" style={st.checkbox} checked={sel.includes(i)}
          onChange={e => set(e.target.checked ? [...sel, i] : sel.filter(x => x !== i))} />
        <span>{label}</span>
      </label>
    );
  });
}

const initial = {
  role: "", goal: "", context: "",
  reasoning: [], output: [], constraints: [], verify: [],
  automation: [], tools: [],
  tone: 3, lang: "English", depth: "intermediate",
};

export default function App() {
  const [lang, setLang] = useState("en");
  const [theme, setTheme] = useState(() => getTheme());
  const [s, setS] = useState(initial);
  const [openSec, setOpenSec] = useState({ 1: true, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false, 8: false });
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const C = themes[theme];
  const st = getSt(C);
  const t = UI[lang];
  const upd = (k, v) => setS(p => ({ ...p, [k]: v }));
  const toggle = n => setOpenSec(p => ({ ...p, [n]: !p[n] }));
  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("pb-theme", newTheme);
  };
  const showToast = m => { if (timer.current) clearTimeout(timer.current); setToast(m); timer.current = setTimeout(() => setToast(null), 1800); };

  const applyTemplate = key => {
    const tpl = TEMPLATES[key];
    if (!tpl) { setS(initial); showToast(t.reset); return; }
    setS({
      ...initial,
      role: tpl.role[lang], goal: tpl.goal[lang], context: tpl.context[lang],
      tone: tpl.tone, depth: tpl.depth,
      reasoning: tpl.reasoning || [], output: tpl.output || [],
      constraints: tpl.constraints || [], verify: tpl.verify || [],
      automation: tpl.automation || [], tools: tpl.tools || [],
    });
    showToast(t.loaded);
  };

  const profile = buildProfile(s);
  const copy = () => navigator.clipboard.writeText(profile).then(() => showToast(t.copied));
  const download = () => {
    const blob = new Blob([profile], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "system-profile.txt"; a.click();
    URL.revokeObjectURL(url);
    showToast(t.downloaded);
  };

  return (
    <div style={st.app}>
      <div style={st.header}>
        <div>
          <div style={st.logo}>{t.title}</div>
          <div style={st.logoSub}>{t.sub}</div>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <div style={st.themeToggle}>
            <button style={st.themeBtn(theme === "dark", C)} onClick={toggleTheme}>Dark</button>
            <button style={st.themeBtn(theme === "light", C)} onClick={toggleTheme}>Light</button>
          </div>
          <div style={st.langToggle}>
            <button style={st.langBtn(lang === "en", C)} onClick={() => setLang("en")}>EN</button>
            <button style={st.langBtn(lang === "sr", C)} onClick={() => setLang("sr")}>SR</button>
          </div>
          {Object.keys(TPL[lang]).map(key => (
            <button key={key} style={st.pill} onClick={() => applyTemplate(key)}
              onMouseEnter={e => { e.currentTarget.style.borderColor = C.gold; e.currentTarget.style.color = C.gold; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.dim; }}>
              {TPL[lang][key]}
            </button>
          ))}
        </div>
      </div>

      <div style={st.main}>
        <div style={st.sidebar}>
          <Section num="01" title={t.s1} open={openSec[1]} toggle={() => toggle(1)} st={st} C={C}>
            <div>
              <label style={st.label}>{t.roleL}</label>
              <input style={st.input} value={s.role} placeholder={t.rolePh} onChange={e => upd("role", e.target.value)} />
            </div>
            <div>
              <label style={st.label}>{t.goalL}</label>
              <textarea style={st.textarea} value={s.goal} placeholder={t.goalPh} onChange={e => upd("goal", e.target.value)} />
            </div>
          </Section>

          <Section num="02" title={t.s2} open={openSec[2]} toggle={() => toggle(2)} st={st} C={C}>
            <div>
              <label style={st.label}>{t.ctxL}</label>
              <textarea style={st.textarea} value={s.context} placeholder={t.ctxPh} onChange={e => upd("context", e.target.value)} />
            </div>
          </Section>

          <Section num="03" title={t.s3} open={openSec[3]} toggle={() => toggle(3)} st={st} C={C}>
            <CheckList opts={REASONING[lang]} sel={s.reasoning} set={v => upd("reasoning", v)} st={st} C={C} />
          </Section>

          <Section num="04" title={t.s4} open={openSec[4]} toggle={() => toggle(4)} st={st} C={C}>
            <CheckList opts={OUTPUT[lang]} sel={s.output} set={v => upd("output", v)} st={st} C={C} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "4px" }}>
              <div>
                <label style={st.label}>{t.langL}</label>
                <select style={st.select} value={s.lang} onChange={e => upd("lang", e.target.value)}>
                  {LANG_OPTS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label style={st.label}>{t.toneL}</label>
                <select style={st.select} value={s.tone} onChange={e => upd("tone", Number(e.target.value))}>
                  {TONE[lang].map((tn, i) => <option key={i} value={i}>{tn}</option>)}
                </select>
              </div>
            </div>
          </Section>

          <Section num="05" title={t.s5} open={openSec[5]} toggle={() => toggle(5)} st={st} C={C}>
            <CheckList opts={CONSTRAINTS[lang]} sel={s.constraints} set={v => upd("constraints", v)} st={st} C={C} />
          </Section>

          <Section num="06" title={t.s6} open={openSec[6]} toggle={() => toggle(6)} st={st} C={C}>
            {DEPTH[lang].map(d => (
              <label key={d.v} style={st.check}>
                <input type="radio" name="depth" style={st.checkbox} checked={s.depth === d.v} onChange={() => upd("depth", d.v)} />
                <span>{d.l}</span>
              </label>
            ))}
          </Section>

          <Section num="07" title={t.s7} open={openSec[7]} toggle={() => toggle(7)} st={st} C={C}>
            <CheckList opts={VERIFY[lang]} sel={s.verify} set={v => upd("verify", v)} st={st} C={C} />
          </Section>

          <Section num="08" title={t.s8} open={openSec[8]} toggle={() => toggle(8)} st={st} C={C}>
            <div style={{ fontSize: "10px", color: C.dimmer, lineHeight: "1.5", marginBottom: "4px" }}>{t.autoNote}</div>
            <CheckList opts={AUTOMATION[lang]} sel={s.automation} set={v => upd("automation", v)} st={st} C={C} />
            <label style={{ ...st.label, marginTop: "8px" }}>{t.toolsL}</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {TOOLS.map(tool => {
                const on = s.tools.includes(tool);
                return (
                  <button key={tool}
                    style={{ ...st.pill, padding: "5px 11px", fontSize: "9px",
                      borderColor: on ? C.gold : C.border, color: on ? C.gold : C.dim,
                      background: on ? (theme === "dark" ? "rgba(184,150,106,0.08)" : "rgba(139,111,71,0.08)") : "transparent" }}
                    onClick={() => upd("tools", on ? s.tools.filter(x => x !== tool) : [...s.tools, tool])}>
                    {tool}
                  </button>
                );
              })}
            </div>
          </Section>
        </div>

        <div style={st.output}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "10px", letterSpacing: "0.3em", color: C.gold, textTransform: "uppercase" }}>{t.outTitle}</span>
            <div style={{ display: "flex", gap: "10px" }}>
              <button style={{ ...st.btn, ...st.btnGold }} onClick={copy}
                onMouseEnter={e => e.currentTarget.style.background = C.goldBright}
                onMouseLeave={e => e.currentTarget.style.background = C.gold}>{t.copy}</button>
              <button style={{ ...st.btn, ...st.btnDark }} onClick={download}
                onMouseEnter={e => e.currentTarget.style.color = C.text}
                onMouseLeave={e => e.currentTarget.style.color = C.dim}>{t.download}</button>
            </div>
          </div>
          <div style={st.outBox}>
            <pre style={st.pre}>{profile}</pre>
          </div>
        </div>
      </div>

      {toast && <div style={st.toast}>{toast}</div>}
    </div>
  );
}