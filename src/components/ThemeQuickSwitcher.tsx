import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check, Sparkles, SlidersHorizontal, Sun, Moon, RefreshCw } from 'lucide-react';
import { useTheme, AVAILABLE_THEMES } from '../context/ThemeContext';

interface ThemeQuickSwitcherProps {
  className?: string;
  variant?: 'header' | 'compact' | 'pill';
}

export const ThemeQuickSwitcher: React.FC<ThemeQuickSwitcherProps> = ({
  className = '',
  variant = 'header'
}) => {
  const { currentTheme, themeConfig, setTheme, setIsThemeStudioOpen, resetToDefault } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className={`relative ${className}`} ref={menuRef}>
      {/* Trigger Button */}
      <button
        type="button"
        id="btn-global-theme-switcher"
        onClick={() => setIsOpen(!isOpen)}
        className="group relative p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/90 border border-slate-700 hover:border-amber-400/60 transition-all flex items-center gap-1.5 shadow-sm text-slate-200 hover:text-white cursor-pointer"
        title="تغيير ألوان ومظهر المنصة بالكامل (Themes & Color Palettes)"
        aria-label="Theme Color Switcher"
      >
        {/* Glowing Color Dots indicator */}
        <div className="flex items-center -space-x-1 space-x-reverse shrink-0">
          <span
            className="w-2.5 h-2.5 rounded-full ring-1 ring-slate-900 shadow-sm"
            style={{ backgroundColor: themeConfig.colors.accent }}
          />
          <span
            className="w-2 h-2 rounded-full ring-1 ring-slate-900 shadow-sm"
            style={{ backgroundColor: themeConfig.colors.secondaryAccent }}
          />
        </div>

        <Palette className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform duration-300" />

        <span className="hidden md:inline-block text-[11px] font-bold text-slate-300 group-hover:text-amber-300 truncate max-w-[100px]">
          {themeConfig.name.split(' ')[0]}
        </span>

        {/* Small badge if dark / light */}
        <span className="hidden lg:inline-flex text-[9px] px-1.5 py-0.2 font-mono rounded bg-slate-900/80 text-amber-300/90 border border-slate-700">
          {themeConfig.isDark ? <Moon className="w-2.5 h-2.5 inline" /> : <Sun className="w-2.5 h-2.5 inline" />}
        </span>
      </button>

      {/* Floating Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute left-0 sm:right-auto sm:left-0 top-full mt-2 w-72 sm:w-80 bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl backdrop-blur-xl z-[120] p-3 text-slate-100 animate-in fade-in zoom-in-95"
          dir="rtl"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-black text-slate-100">ألوان ومظاهر النظام</span>
            </div>
            <button
              type="button"
              onClick={() => {
                resetToDefault();
                setIsOpen(false);
              }}
              className="text-[10px] text-slate-400 hover:text-amber-300 flex items-center gap-1 transition-colors px-1.5 py-0.5 rounded hover:bg-slate-800"
              title="العودة للمظهر الملكي الافتراضي"
            >
              <RefreshCw className="w-2.5 h-2.5" />
              <span>الافتراضي</span>
            </button>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed mb-2.5">
            اختر لوحة الألوان المفضلة لتطبيقها فوراً على كامل أركان المنصة والواجهات:
          </p>

          {/* Themes Grid */}
          <div className="grid grid-cols-1 gap-1.5 max-h-72 overflow-y-auto pr-0.5 pl-1 custom-scrollbar">
            {AVAILABLE_THEMES.map((t) => {
              const isSelected = currentTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTheme(t.id);
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-right transition-all group ${
                    isSelected
                      ? 'bg-slate-800/90 border border-amber-400/60 shadow-md ring-1 ring-amber-400/20'
                      : 'hover:bg-slate-800/60 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* Swatch 4-dot preview box */}
                    <div
                      className="w-8 h-8 rounded-lg border border-slate-700 p-1 flex items-center justify-center shrink-0 shadow-inner"
                      style={{ backgroundColor: t.colors.bgMain }}
                    >
                      <div className="grid grid-cols-2 gap-0.5 w-full h-full">
                        <span className="rounded-xs" style={{ backgroundColor: t.previewColors[0] }} />
                        <span className="rounded-xs" style={{ backgroundColor: t.previewColors[1] }} />
                        <span className="rounded-xs" style={{ backgroundColor: t.previewColors[2] }} />
                        <span className="rounded-xs" style={{ backgroundColor: t.previewColors[3] }} />
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-xs font-bold truncate ${
                            isSelected ? 'text-amber-300' : 'text-slate-200 group-hover:text-white'
                          }`}
                        >
                          {t.name}
                        </span>
                        {t.isDefault && (
                          <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1 rounded-sm font-semibold">
                            الأصلي
                          </span>
                        )}
                        {!t.isDark && (
                          <span className="text-[9px] bg-sky-500/20 text-sky-300 border border-sky-500/30 px-1 rounded-sm font-semibold flex items-center gap-0.5">
                            <Sun className="w-2 h-2" /> فاتح
                          </span>
                        )}
                      </div>
                      <p className="text-[9px] text-slate-400 truncate">{t.nameEn}</p>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-amber-500/20 border border-amber-400/80 flex items-center justify-center text-amber-300 shrink-0 mr-2">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer Action to open Full Studio Modal */}
          <div className="pt-2.5 mt-2.5 border-t border-slate-800 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsThemeStudioOpen(true);
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-amber-600/20 hover:from-amber-500/30 hover:to-amber-600/30 border border-amber-500/40 text-amber-300 hover:text-white text-xs font-black transition-all shadow-sm group"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              <span>فتح استوديو المظاهر والألوان الكامل</span>
              <Sparkles className="w-3 h-3 text-amber-400" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
