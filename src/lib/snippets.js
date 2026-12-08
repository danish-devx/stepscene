/* ------------------------------------------------------------------ */
/* User snippets — "My Code".                                          */
/* The Playground lets a learner save any snippet under a name; it     */
/* lives in localStorage ( key: stepscene-snippets ) and survives      */
/* reloads. Each entry:                                                */
/*   { id, name, code, createdAt, updatedAt }                          */
/* Newest-first everywhere. All storage access is guarded — private    */
/* mode / disabled storage simply degrades to an empty list.           */
/* ------------------------------------------------------------------ */

const KEY = 'stepscene-snippets';
const MAX_SNIPPETS = 60;
const MAX_NAME_LEN = 60;

function isValidSnippet(s) {
  return (
    s &&
    typeof s === 'object' &&
    typeof s.id === 'string' &&
    typeof s.name === 'string' &&
    typeof s.code === 'string' &&
    typeof s.createdAt === 'number' &&
    typeof s.updatedAt === 'number'
  );
}

function normalize(list) {
  return list
    .filter(isValidSnippet)
    .map((s) => ({
      id: s.id,
      name: s.name.slice(0, MAX_NAME_LEN),
      code: s.code,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    }))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export function loadSnippets() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return normalize(Array.isArray(raw) ? raw : []);
  } catch (e) {
    return [];
  }
}

function persist(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    return false; // private mode / storage full — list stays in memory only
  }
}

function makeId() {
  return `snip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/* Save (insert or update). Pass id to update in place; omit it (or
   pass null) to always create a new entry. Returns the stored snippet. */
export function saveSnippet({ id = null, name, code }) {
  const list = loadSnippets();
  const now = Date.now();
  const safeName = String(name || '').trim().slice(0, MAX_NAME_LEN) || 'Untitled snippet';
  const safeCode = String(code ?? '');

  if (id) {
    const idx = list.findIndex((s) => s.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], name: safeName, code: safeCode, updatedAt: now };
      const updated = normalize(list);
      persist(updated);
      return updated.find((s) => s.id === id) || list[idx];
    }
  }

  const snippet = {
    id: makeId(),
    name: safeName,
    code: safeCode,
    createdAt: now,
    updatedAt: now,
  };
  const next = normalize([snippet, ...list]).slice(0, MAX_SNIPPETS);
  persist(next);
  return snippet;
}

export function deleteSnippet(id) {
  const next = loadSnippets().filter((s) => s.id !== id);
  persist(next);
  return next;
}

export function renameSnippet(id, name) {
  return saveSnippet({ id, name, code: loadSnippets().find((s) => s.id === id)?.code || '' });
}

export function getSnippet(id) {
  return loadSnippets().find((s) => s.id === id) || null;
}

/* Tiny relative-time formatter for the snippet list rows. */
export function timeAgo(ts) {
  const diff = Math.max(0, Date.now() - ts);
  if (diff < 60000) return 'just now';
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}
