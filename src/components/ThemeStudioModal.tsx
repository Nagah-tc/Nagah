import React, { useState } from 'react';
import {
  Palette,
  X,
  Check,
  Sparkles,
  RefreshCw,
  Sun,
  Moon,
  Shield,
  Layers,
  Crown,
  Zap,
  Activity,
  CheckCircle2
} from 'lucide-react';
import { useTheme, AVAILABLE_THEMES, ThemeConfig } from '../context/ThemeContext';

export const ThemeStudioModal: React.FC = () => {
  const { currentTheme, themeConfig, setTheme, isThemeStudioOpen, setIsThemeStudioOpen, resetToDefault } = useTheme();
  const [activeCategory, setActiveCategory] = useState<'all' | 'royal' | 'luxury' | 'modern' | 'nature' | 'light'>('all');

  if (!isThemeStudioOpen) return null;

  const filteredThemes = AVAILABLE_THEMES.filter(t => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'light') return !t.isDark;
    return t.category === activeCategory;
  });

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[200] flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div
        className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-100"
        dir="rtl"
      >
        {/* Modal Topbar */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-md">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-slate-100 flex items-center gap-2">
                  استوديو المظاهر وتخصيص ألوان المنصة
                </h2>
                <span className="text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                  10 مظاهر متنوعة
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                غيّر المظهر اللوني لكافة الواجهات والأزرار والجداول بضغطة زر مع الحفاظ الدائم على المظهر الملكي الأصلي
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetToDefault}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 text-xs font-bold border border-slate-700 transition-all"
              title="استعادة المظهر الملكي الافتراضي"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>استعادة النمط الملكي الافتراضي</span>
            </button>

            <button
              type="button"
              onClick={() => setIsThemeStudioOpen(false)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors border border-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Preview Strip */}
        <div
          className="p-3 sm:p-4 border-b border-slate-800 shrink-0 transition-all duration-300"
          style={{
            background: `linear-gradient(135deg, ${themeConfig.colors.bgMainGradientStart} 0%, ${themeConfig.colors.bgMainGradientMid} 50%, ${themeConfig.colors.bgMainGradientEnd} 100%)`
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-slate-200">النمط المفعل حالياً:</span>
              <span
                className="text-xs font-bold px-2.5 py-1 rounded-full border shadow-sm flex items-center gap-1.5"
                style={{
                  backgroundColor: themeConfig.colors.accentLight,
                  borderColor: themeConfig.colors.accent,
                  color: themeConfig.colors.accentText
                }}
              >
                <Sparkles className="w-3 h-3" />
                {themeConfig.name}
              </span>
              {themeConfig.isDefault && (
                <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                  ★ المظهر الأصلي
                </span>
              )}
            </div>

            {/* Live Sample Controls to test colors */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                className="px-3 py-1 rounded-lg text-xs font-bold transition-all shadow flex items-center gap-1.5"
                style={{
                  backgroundColor: themeConfig.colors.accent,
                  color: themeConfig.isDark ? '#070b14' : '#ffffff'
                }}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>زر مميز (Primary)</span>
              </button>

              <button
                type="button"
                className="px-3 py-1 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5"
                style={{
                  borderColor: themeConfig.colors.border,
                  backgroundColor: themeConfig.colors.bgCard,
                  color: themeConfig.colors.textPrimary
                }}
              >
                <Activity className="w-3.5 h-3.5" style={{ color: themeConfig.colors.secondaryAccent }} />
                <span>بطاقة تفاعلية</span>
              </button>

              <span
                className="text-[11px] font-mono font-bold px-2 py-1 rounded-md border"
                style={{
                  backgroundColor: themeConfig.colors.accentLight,
                  borderColor: themeConfig.colors.border,
                  color: themeConfig.colors.accentText
                }}
              >
                100% متزامن
              </span>
            </div>
          </div>
        </div>

        {/* Filter Categories */}
        <div className="px-4 py-2.5 bg-slate-950/40 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto shrink-0">
          <span className="text-xs text-slate-400 font-bold ml-1">التصنيف:</span>
          {[
            { id: 'all', label: 'الكل (10 مظاهر)' },
            { id: 'royal', label: '👑 الملكي والأرجواني' },
            { id: 'luxury', label: '💎 الفاخر والذهب' },
            { id: 'modern', label: '🌊 التيركواز والمودرن' },
            { id: 'nature', label: '🌿 الزمرد الطبيعي' },
            { id: 'light', label: '☀️ النمط الفاتح النهاري' }
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeCategory === cat.id
                  ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Themes Grid */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredThemes.map((t) => {
              const isSelected = currentTheme === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative group flex flex-col justify-between ${
                    isSelected
                      ? 'bg-slate-800/90 border-amber-400 shadow-xl ring-2 ring-amber-400/30'
                      : 'bg-slate-800/40 hover:bg-slate-800/70 border-slate-700/80 hover:border-slate-600'
                  }`}
                >
                  {/* Card Top */}
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-10 h-10 rounded-xl border flex items-center justify-center p-1 shadow-md shrink-0"
                          style={{
                            backgroundColor: t.colors.bgMain,
                            borderColor: t.colors.border
                          }}
                        >
                          <div className="grid grid-cols-2 gap-0.5 w-full h-full">
                            <span className="rounded-xs" style={{ backgroundColor: t.previewColors[0] }} />
                            <span className="rounded-xs" style={{ backgroundColor: t.previewColors[1] }} />
                            <span className="rounded-xs" style={{ backgroundColor: t.previewColors[2] }} />
                            <span className="rounded-xs" style={{ backgroundColor: t.previewColors[3] }} />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="font-black text-sm text-slate-100">{t.name}</h3>
                            {t.isDefault && (
                              <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.2 rounded-md font-bold">
                                الافتراضي الأصلي
                              </span>
                            )}
                            {!t.isDark && (
                              <span className="text-[10px] bg-sky-500/20 text-sky-300 border border-sky-500/30 px-1.5 py-0.2 rounded-md font-bold flex items-center gap-0.5">
                                <Sun className="w-2.5 h-2.5" /> نمط فاتح
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono">{t.nameEn}</p>
                        </div>
                      </div>

                      {/* Selected / Select Button */}
                      {isSelected ? (
                        <div className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-bold flex items-center gap-1 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>المفعل حالياً</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTheme(t.id);
                          }}
                          className="px-3 py-1 rounded-xl bg-slate-700 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-bold transition-all border border-slate-600 shrink-0"
                        >
                          تطبيق هذا المظهر
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-3">{t.description}</p>
                  </div>

                  {/* Visual Live Palette Simulation */}
                  <div
                    className="p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs"
                    style={{
                      background: `linear-gradient(to right, ${t.colors.bgMainGradientStart}, ${t.colors.bgMainGradientEnd})`,
                      borderColor: t.colors.border
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold" style={{ color: t.colors.textPrimary }}>
                        المعاينة:
                      </span>
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold shadow-xs"
                        style={{
                          backgroundColor: t.colors.accent,
                          color: t.isDark ? '#070b14' : '#ffffff'
                        }}
                      >
                        أزرار
                      </span>
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold border"
                        style={{
                          backgroundColor: t.colors.accentLight,
                          borderColor: t.colors.border,
                          color: t.colors.accentText
                        }}
                      >
                        شارات
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {t.previewColors.map((c, i) => (
                        <span
                          key={i}
                          className="w-4 h-4 rounded-full border border-slate-900 shadow-sm"
                          style={{ backgroundColor: c }}
                          title={c}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>يتم حفظ اختيارك تلقائياً وتطبيقه على كافة أجهزة المركز والواجهات فوراً.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetToDefault}
              className="sm:hidden px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold border border-slate-700"
            >
              الافتراضي
            </button>

            <button
              type="button"
              onClick={() => setIsThemeStudioOpen(false)}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all shadow-md"
            >
              إغلاق وتأكيد الاختيار
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
