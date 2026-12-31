import { useEffect, useRef, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage, type Language } from '../context/LanguageContext';

interface LanguageOption {
  code: Language;
  label: string;
  short: string;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ar', label: 'العربية', short: 'AR' },
];

interface LanguageSwitcherProps {
  size?: 'sm' | 'md';
  placement?: 'bottom' | 'top';
  align?: 'left' | 'right';
}

export function LanguageSwitcher({
  size = 'md',
  placement = 'bottom',
  align = 'right',
}: LanguageSwitcherProps) {
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (code: Language) => {
    setLang(code);
    setOpen(false);
  };

  const buttonClasses =
    size === 'sm'
      ? 'h-10 w-10 rounded-xl'
      : 'h-9 w-9 rounded-lg';

  const positionClasses = [
    placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
    align === 'left' ? 'left-0' : 'right-0',
  ].join(' ');

  return (
    <div ref={containerRef} className="relative inline-flex shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('switchLang')}
        aria-haspopup="menu"
        aria-expanded={open}
        title={t('switchLang')}
        className={`inline-flex ${buttonClasses} items-center justify-center border border-purple-950/12 dark:border-purple-400/20 bg-white/70 dark:bg-[#140C24]/70 text-zinc-700 dark:text-zinc-200 hover:border-purple-500/40 hover:bg-purple-500/10 hover:text-[#6D28D9] dark:hover:text-[#C084FC] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500`}
      >
        <Globe className="h-4 w-4" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={t('switchLang')}
            initial={{ opacity: 0, y: placement === 'top' ? 6 : -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: placement === 'top' ? 6 : -6, scale: 0.96 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute ${positionClasses} z-50 min-w-[152px] overflow-hidden rounded-xl border border-purple-950/12 dark:border-purple-400/22 bg-white dark:bg-[#120B20] p-1.5 shadow-xl shadow-purple-950/20 dark:shadow-black/50`}
          >
            {LANGUAGE_OPTIONS.map((option) => {
              const selected = lang === option.code;
              return (
                <button
                  key={option.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => handleSelect(option.code)}
                  className={`flex w-full min-h-10 items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'bg-purple-500/15 text-[#6D28D9] dark:text-[#C084FC]'
                      : 'text-zinc-700 dark:text-zinc-200 hover:bg-purple-500/8'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-zinc-400 dark:text-zinc-500 w-5 text-left">
                      {option.short}
                    </span>
                    <span dir={option.code === 'ar' ? 'rtl' : 'ltr'}>{option.label}</span>
                  </span>
                  {selected && <Check className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
