// Leumi account data lives in memory only. Crossing to max.html / leumi.html
// would drop it, so the last page writes a one-shot hand-off. sessionStorage
// is enough in a normal tab; iOS home-screen PWAs often wipe it on a full
// navigation, so the same payload is also kept in localStorage and deleted
// as soon as the dashboard reads it (or after 15 minutes).
const HANDOFF_KEY = "tb-leumi-handoff";
const HANDOFF_MAX_AGE_MS = 15 * 60 * 1000;

function readStore(store) {
  try { return store.getItem(HANDOFF_KEY); } catch { return null; }
}
function writeStore(store, raw) {
  try { store.setItem(HANDOFF_KEY, raw); } catch {}
}
function dropStore(store) {
  try { store.removeItem(HANDOFF_KEY); } catch {}
}

export function saveLeumiHandoff(data) {
  const raw = JSON.stringify({ ...data, ts: Date.now() });
  writeStore(sessionStorage, raw);
  writeStore(localStorage, raw);
}

export function clearLeumiHandoff() {
  dropStore(sessionStorage);
  dropStore(localStorage);
}

export function takeLeumiHandoff() {
  const raw = readStore(sessionStorage) || readStore(localStorage);
  clearLeumiHandoff();
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (data.ts && Date.now() - data.ts > HANDOFF_MAX_AGE_MS) return null;
    return data;
  } catch { return null; }
}
