import { computeStatus, formatDuration } from "./src/schedule.js";

const STORAGE_KEY = "vigil-kiroween-v1";
const DAY_MS = 24 * 60 * 60 * 1000;

const seed = () => ({
  lastCheckIn: new Date().toISOString(),
  intervalDays: 7,
  graceDays: 3,
  simulatedNow: new Date().toISOString(),
  bequests: [
    {
      id: crypto.randomUUID(),
      title: "Account recovery note",
      keeper: "Maya",
      email: "maya@example.com",
      message: "The spare hardware key is in the blue envelope. Start with the email account, then the password manager.",
      createdAt: new Date().toISOString()
    },
    {
      id: crypto.randomUUID(),
      title: "A short goodbye",
      keeper: "Raka",
      email: "raka@example.com",
      message: "Thank you for checking on me. Please tell everyone I kept the porch light on for them.",
      createdAt: new Date().toISOString()
    }
  ]
});

let state = load();

const els = {
  stateTitle: document.querySelector("#stateTitle"),
  stateText: document.querySelector("#stateText"),
  dueText: document.querySelector("#dueText"),
  releaseText: document.querySelector("#releaseText"),
  remainingText: document.querySelector("#remainingText"),
  waxFill: document.querySelector("#waxFill"),
  intervalSelect: document.querySelector("#intervalSelect"),
  bequestForm: document.querySelector("#bequestForm"),
  bequestList: document.querySelector("#bequestList"),
  keeperSelect: document.querySelector("#keeperSelect"),
  keeperList: document.querySelector("#keeperList")
};

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || seed();
  } catch {
    return seed();
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function status() {
  return computeStatus({
    lastCheckIn: state.lastCheckIn,
    intervalDays: state.intervalDays,
    graceDays: state.graceDays,
    now: state.simulatedNow
  });
}

function dateText(iso) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}

function render() {
  const current = status();
  const titles = {
    protected: "Protected",
    grace: "Grace period",
    released: "Released"
  };
  const texts = {
    protected: "Your keepers cannot open sealed bequests yet.",
    grace: "Check-in is overdue. One check-in now returns every bequest to sealed state.",
    released: "Silence crossed the grace period. Keepers can now open their bequests."
  };

  els.stateTitle.textContent = titles[current.state];
  els.stateText.textContent = texts[current.state];
  els.dueText.textContent = dateText(current.dueAt);
  els.releaseText.textContent = dateText(current.releaseAt);
  els.remainingText.textContent = current.state === "protected"
    ? `${formatDuration(current.msUntilDue)} to due`
    : current.state === "grace"
      ? `${formatDuration(current.msUntilRelease)} to release`
      : "released";
  els.waxFill.style.transform = `scaleY(${Math.max(.08, 1 - current.progress)})`;
  els.intervalSelect.value = String(state.intervalDays);

  els.bequestList.innerHTML = state.bequests.length ? state.bequests.map((item) => `
    <article class="card">
      <span class="badge">${current.state === "released" ? "Released" : "Sealed"}</span>
      <h3>${escapeHtml(item.title)}</h3>
      <p class="meta">Keeper: ${escapeHtml(item.keeper)}${item.email ? ` · ${escapeHtml(item.email)}` : ""}</p>
      <p class="${current.state === "released" ? "" : "sealed"}">${escapeHtml(item.message)}</p>
    </article>
  `).join("") : `<div class="empty">No bequests yet. Seal the first one above.</div>`;

  const keepers = [...new Set(state.bequests.map((item) => item.keeper))];
  const selected = els.keeperSelect.value || keepers[0] || "";
  els.keeperSelect.innerHTML = keepers.map((keeper) => `<option ${keeper === selected ? "selected" : ""}>${escapeHtml(keeper)}</option>`).join("");
  const visible = state.bequests.filter((item) => item.keeper === els.keeperSelect.value);
  els.keeperList.innerHTML = visible.length ? visible.map((item) => `
    <article class="card">
      <span class="badge">${current.state === "released" ? "Open" : "Locked"}</span>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${current.state === "released" ? escapeHtml(item.message) : "This bequest is sealed until Vigil reaches the release state."}</p>
    </article>
  `).join("") : `<div class="empty">Choose a keeper after creating a bequest.</div>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;"
  })[char]);
}

function advance(days) {
  state.simulatedNow = new Date(new Date(state.simulatedNow).getTime() + days * DAY_MS).toISOString();
  save();
  render();
}

document.querySelector("#checkInBtn").addEventListener("click", () => {
  state.lastCheckIn = state.simulatedNow;
  save();
  render();
});
document.querySelector("#advanceDayBtn").addEventListener("click", () => advance(1));
document.querySelector("#advanceWeekBtn").addEventListener("click", () => advance(7));
document.querySelector("#resetBtn").addEventListener("click", () => {
  state = seed();
  save();
  render();
});
els.intervalSelect.addEventListener("change", () => {
  state.intervalDays = Number(els.intervalSelect.value);
  save();
  render();
});
els.bequestForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(els.bequestForm);
  state.bequests.unshift({
    id: crypto.randomUUID(),
    title: data.get("title"),
    keeper: data.get("keeper"),
    email: data.get("email"),
    message: data.get("message"),
    createdAt: new Date().toISOString()
  });
  els.bequestForm.reset();
  save();
  render();
});
els.keeperSelect.addEventListener("change", render);
document.querySelector("#exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "vigil-backup.json";
  link.click();
  URL.revokeObjectURL(url);
});
document.querySelector("#importInput").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  state = JSON.parse(await file.text());
  save();
  render();
});

save();
render();
