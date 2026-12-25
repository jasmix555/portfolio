import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { patchUrl, readQuery, toSearch, type Query } from "./urlState";

export type { Query };

export type ModalKind = "record" | "concept" | "year";
export type ModalTarget = { kind: ModalKind; id: string } | null;

const PATHS: Record<ModalKind, string> = {
  record: "/records",
  concept: "/ideas",
  year: "/timeline",
};

export const hrefFor = (t: NonNullable<ModalTarget>) =>
  `${PATHS[t.kind]}/${t.id}`;

const parsePath = (path: string): ModalTarget => {
  const clean = path.split("?")[0].split("#")[0].replace(/\/$/, "");
  for (const kind of Object.keys(PATHS) as ModalKind[]) {
    const base = PATHS[kind];
    if (clean.startsWith(`${base}/`)) {
      const id = clean.slice(base.length + 1);
      if (id && !id.includes("/")) return { kind, id };
    }
  }
  return null;
};

const queryOf = (path: string) =>
  readQuery(path.includes("?") ? path.slice(path.indexOf("?")) : "");

const buildUrl = (target: ModalTarget, query: Query) =>
  (target ? hrefFor(target) : "/") + toSearch(query);

export function useArchiveRoute() {
  const router = useRouter();
  // Parsed from asPath so the server and first client render agree.
  const [target, setTarget] = useState<ModalTarget>(() =>
    parsePath(router.asPath)
  );
  const [query, setQuery] = useState<Query>(() => queryOf(router.asPath));
  // Modal URLs pushed this session, so closing can go back.
  const pushed = useRef(0);

  useEffect(() => {
    // Stops Next's router remounting the page on back navigation.
    router.beforePopState(() => false);
    // Stops the browser restoring the 0 it saved while the modal had scrolling locked.
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    // A static page hydrates before Next fills in the query, so read it off the location once.
    setQuery((prev) => {
      const fromUrl = readQuery();
      return toSearch(prev) === toSearch(fromUrl) ? prev : fromUrl;
    });

    const onPop = () => {
      setTarget(parsePath(window.location.pathname));
      setQuery(readQuery());
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      router.beforePopState(() => true);
    };
  }, [router]);

  // Re-read the URL: the locale toggle writes `lang` without going through this hook.
  const go = useCallback(
    (next: ModalTarget, mode: "push" | "replace") => {
      const live = readQuery();
      const url = buildUrl(next, live);
      // Not null: Next's popstate handler would rewrite the address bar.
      const state = { archive: true };
      if (mode === "push") window.history.pushState(state, "", url);
      else window.history.replaceState(state, "", url);
      setTarget(next);
      setQuery(live);
    },
    []
  );

  const open = useCallback(
    (next: NonNullable<ModalTarget>) => {
      go(next, "push");
      pushed.current += 1;
    },
    [go]
  );

  const step = useCallback(
    (next: NonNullable<ModalTarget>) => go(next, "replace"),
    [go]
  );

  const close = useCallback(() => {
    if (pushed.current > 0) {
      pushed.current -= 1;
      window.history.back(); // popstate clears `target`
      return;
    }
    go(null, "replace");
  }, [go]);

  const patchQuery = useCallback(
    (patch: Record<string, string | null>) => setQuery(patchUrl(patch)),
    []
  );

  return { target, query, open, step, close, patchQuery };
}
