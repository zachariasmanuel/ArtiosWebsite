// Villa finder / assistant. Offline mode is a guided finder over the page's villa index
// (no AI, no live agent, and the panel says so). With integrations.chatApi it calls the Worker.
import { track } from "./analytics.js";
import { escapeHtml } from "./forms.js";

const A = window.ARTIOS || {};
const wa = text => `https://wa.me/${A.whatsapp}?text=${encodeURIComponent(text)}`;
const base = (A.base || "/").replace(/\/$/, "");

export function initChat() {
  const panel = document.querySelector("[data-chat]");
  const opener = document.querySelector("[data-chat-open]");
  if (!panel || !opener) return;
  const log = panel.querySelector("[data-chat-log]");
  const chips = panel.querySelector("[data-chat-chips]");
  const handoff = panel.querySelector("[data-chat-handoff]");
  const form = panel.querySelector("[data-chat-form]");
  const villas = JSON.parse(document.getElementById("villaIndex")?.textContent || "[]");
  const live = !!(A.integrations && A.integrations.chatApi);
  const state = { dest: "", guests: 0, must: "" };
  const history = [];
  let started = false;

  const say = (html, who = "bot") => {
    const el = document.createElement("div");
    el.className = `chat-msg chat-msg--${who}`;
    el.innerHTML = html;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
  };
  const ask = (opts, onPick) => {
    chips.innerHTML = "";
    opts.forEach(([label, value]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = label;
      b.addEventListener("click", () => { say(escapeHtml(label), "me"); chips.innerHTML = ""; onPick(value); });
      chips.appendChild(b);
    });
    chips.querySelector("button")?.focus({ preventScroll: true });
  };
  const setHandoff = text => { handoff.href = wa(text); };

  function finder() {
    say("Hi! I can match you to the right Artios villa in a few taps. Where would you like to stay?");
    ask([["Goa", "goa"], ["Sri Lanka", "sri-lanka"], ["Either", ""]], d => {
      state.dest = d;
      say("How many guests, including children?");
      ask([["2", 2], ["3–4", 4], ["5–6", 6], ["7–8", 8], ["9+", 9]], g => {
        state.guests = g;
        say("Anything you can't do without?");
        ask([["Private pool", "privatePool"], ["Pet-friendly", "petFriendly"], ["Near the beach", "nearBeach"], ["No preference", ""]], m => { state.must = m; results(); });
      });
    });
  }

  function results() {
    let list = villas.filter(v => (!state.dest || v.d === state.dest) && v.g >= state.guests && (!state.must || v.f.includes(state.must)));
    const relaxed = !list.length;
    if (relaxed) list = villas.filter(v => (!state.dest || v.d === state.dest) && v.g >= state.guests);
    list.sort((a, b) => a.g - b.g);
    track("chat_open", { mode: "finder", results: list.length });
    if (!list.length) {
      say("None of our villas fits that exact mix, but our team often has options. Tap below to ask on WhatsApp.");
    } else {
      say(`${relaxed ? "No exact match for that, so here are the closest options" : `Here ${list.length === 1 ? "is the villa" : `are ${list.length} villas`} that fit`}:` +
        `<ul class="chat-results">${list.slice(0, 4).map(v => `<li><a href="${base}/villas/${v.s}.html"><strong>${escapeHtml(v.n)}</strong><span>${escapeHtml(v.a)} · ${v.b} bedrooms · up to ${v.g} guests</span></a></li>`).join("")}</ul>` +
        `Rates and dates are confirmed personally. Open a villa to request availability, or send these to us on WhatsApp.`);
    }
    const names = list.slice(0, 4).map(v => v.n).join(", ");
    setHandoff(`Hello Artios Stays, I'm looking for a villa${state.dest ? ` in ${state.dest === "goa" ? "Goa" : "Sri Lanka"}` : ""} for ${state.guests >= 9 ? "9+" : state.guests} guests.${names ? ` I liked: ${names}.` : ""} Please share availability and rates.`);
    ask([["Start again", "again"]], () => { log.innerHTML = ""; finder(); });
  }

  async function send(q) {
    say(escapeHtml(q), "me");
    history.push({ role: "user", content: q });
    const typing = document.createElement("div");
    typing.className = "chat-msg chat-msg--bot chat-msg--typing"; typing.textContent = "…";
    log.appendChild(typing);
    try {
      const res = await fetch(`${A.apiBase}/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history.slice(-12), page: location.pathname }) });
      const json = await res.json();
      typing.remove();
      if (!res.ok || !json.reply) throw new Error();
      history.push({ role: "assistant", content: json.reply });
      say(escapeHtml(json.reply).replace(/\n/g, "<br>"));
      if (json.handoff) { setHandoff(json.handoff); track("chat_handoff", { reason: "suggested" }); }
    } catch {
      typing.remove();
      say("Sorry, I couldn't answer that just now. Our team can help on WhatsApp.");
    }
  }

  const open = () => {
    panel.hidden = false; opener.setAttribute("aria-expanded", "true");
    document.body.classList.add("chat-open");
    if (!started) { started = true; track("chat_open", { mode: live ? "assistant" : "finder" }); live ? say("Hi! Ask me anything about our villas in Goa and Sri Lanka: sizes, pools, pets, locations. I'll hand you to our team for dates and rates.") : finder(); }
    (panel.querySelector("#chatInput") || panel.querySelector("[data-chat-close]")).focus();
  };
  const close = () => { panel.hidden = true; opener.setAttribute("aria-expanded", "false"); document.body.classList.remove("chat-open"); opener.focus(); };
  opener.addEventListener("click", () => (panel.hidden ? open() : close()));
  panel.querySelector("[data-chat-close]").addEventListener("click", close);
  panel.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  handoff.addEventListener("click", () => track("chat_handoff", { reason: "button" }));
  form?.addEventListener("submit", e => { e.preventDefault(); const q = form.q.value.trim(); if (q) { form.q.value = ""; send(q); } });
}
