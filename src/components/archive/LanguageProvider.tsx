import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useRouter } from "next/router";
import type { Lang } from "./i18n";
import { patchUrl, readQuery } from "./urlState";

type LangState = { lang: Lang; setLang: (l: Lang) => void };

const LangContext = createContext<LangState>({ lang: "en", setLang: () => {} });

export const useLang = () => useContext(LangContext);

const isLang = (v: string | null | undefined): v is Lang =>
  v === "en" || v === "jp";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  // Always "en" on the server and first render, to avoid a hydration mismatch.
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const fromUrl = readQuery().lang;
    const stored = localStorage.getItem("lang");
    setLangState(
      isLang(fromUrl)
        ? fromUrl
        : isLang(stored)
          ? stored
          : navigator.language?.toLowerCase().startsWith("ja")
            ? "jp"
            : "en"
    );
  }, []);

  /** Waits for router.isReady: Next's own replaceState after hydration would wipe an earlier write. */
  useEffect(() => {
    if (!router.isReady) return;
    patchUrl({ lang });
  }, [router.isReady, lang]);

  useEffect(() => {
    const onPop = () => {
      const fromUrl = readQuery().lang;
      if (isLang(fromUrl)) setLangState(fromUrl);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "jp" ? "ja" : "en";
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    localStorage.setItem("lang", next);
  }, []);

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {children}
    </LangContext.Provider>
  );
}
