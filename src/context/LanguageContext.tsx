import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Check, Languages } from 'lucide-react';

export type AppLanguage = 'en' | 'ur';

interface LanguageContextValue {
  lang: AppLanguage;
  isUrdu: boolean;
  setLang: (lang: AppLanguage) => void;
  t: (en: string, ur: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  isUrdu: false,
  setLang: () => {},
  t: (en) => en,
});

const STORAGE_KEY = 'sketchmotion_ui_language';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'ur' || saved === 'en') return saved;
    } catch {
      // ignore storage issues in iframe
    }
    return 'en';
  });

  const setLang = (next: AppLanguage) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage issues
    }
  };

  const isUrdu = lang === 'ur';
  const t = (en: string, ur: string) => (isUrdu ? ur : en);

  return (
    <LanguageContext.Provider value={{ lang, isUrdu, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

/**
 * Compact top-right corner language icon button with a minimal dropdown (English / اردو).
 * Defaults to English.
 */
export const LanguageCornerSwitcher: React.FC = () => {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={lang === 'ur' ? 'زبان تبدیل کریں (English / اردو)' : 'Language (English / Urdu)'}
        aria-label="Language Switcher"
        aria-expanded={open}
        className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
          open || lang === 'ur'
            ? 'bg-slate-800 border-amber-400/70 text-amber-300'
            : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-500'
        }`}
      >
        <Languages className="w-4 h-4" />
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-32 rounded-lg bg-[#0F172A] border border-slate-700 shadow-2xl py-1 z-50">
          <button
            type="button"
            onClick={() => {
              setLang('en');
              setOpen(false);
            }}
            className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
              lang === 'en'
                ? 'bg-amber-500/15 text-amber-300 font-semibold'
                : 'text-slate-200 hover:bg-slate-800'
            }`}
          >
            <span>English</span>
            {lang === 'en' && <Check className="w-3.5 h-3.5 text-amber-400" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setLang('ur');
              setOpen(false);
            }}
            className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
              lang === 'ur'
                ? 'bg-amber-500/15 text-amber-300 font-semibold'
                : 'text-slate-200 hover:bg-slate-800'
            }`}
          >
            <span>اردو</span>
            {lang === 'ur' && <Check className="w-3.5 h-3.5 text-amber-400" />}
          </button>
        </div>
      )}
    </div>
  );
};
