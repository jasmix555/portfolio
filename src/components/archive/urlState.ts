/** The records controls and locale toggle share the query string: patch the live URL, never a cached copy. */
export type Query = Record<string, string>;

const parse = (search: string): Query => {
  const out: Query = {};
  new URLSearchParams(search).forEach((v, k) => {
    if (v) out[k] = v;
  });
  return out;
};

export const readQuery = (search?: string): Query =>
  parse(
    search ?? (typeof window === "undefined" ? "" : window.location.search)
  );

export const toSearch = (q: Query) => {
  const p = new URLSearchParams();
  Object.keys(q)
    .sort()
    .forEach((k) => p.set(k, q[k]));
  const s = p.toString();
  return s ? `?${s}` : "";
};

export const merge = (
  base: Query,
  patch: Record<string, string | null>
): Query => {
  const next = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (v === null) delete next[k];
    else next[k] = v;
  }
  return next;
};

export const patchUrl = (patch: Record<string, string | null>): Query => {
  const next = merge(readQuery(), patch);
  window.history.replaceState(
    // Not null: Next's popstate handler rewrites the address bar for a null state.
    { archive: true },
    "",
    window.location.pathname + toSearch(next) + window.location.hash
  );
  return next;
};
