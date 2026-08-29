import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

export interface ThemeConfig {
  id: string;
  name: string;
  nameEn: string;
  category: 'royal' | 'modern' | 'nature' | 'luxury' | 'light' | 'futuristic';
  description: string;
  isDefault?: boolean;
  isDark: boolean;
  colors: {
    bgMain: string;
    bgMainGradientStart: string;
    bgMainGradientMid: string;
    bgMainGradientEnd: string;
    bgHeader: string;
    bgSidebar: string;
    bgCard: string;
    bgCardHover: string;
    border: string;
    borderHover: string;
    accent: string;
    accentHover: string;
    accentLight: string;
    accentText: string;
    accentGlow: string;
    secondaryAccent: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    goldTone: string;
    glowShadow: string;
  };
  previewColors: [string, string, string, string]; // 4 swatch dots for UI
}

export const AVAILABLE_THEMES: ThemeConfig[] = [
  {
    id: 'royal_sapphire',
    name: 'الافتراضي الملكي (سافاير وذهب)',
    nameEn: 'Royal Sapphire & Gold (Default)',
    category: 'royal',
    description: 'المظهر الكلاسيكي الأصلي لمركز النجاح - كحلي داكن ملكي مع تطعيمات ذهبية ولمسات نيون فخمة.',
    isDefault: true,
    isDark: true,
    colors: {
      bgMain: '#070b14',
      bgMainGradientStart: '#0a0f1d',
      bgMainGradientMid: '#0d1424',
      bgMainGradientEnd: '#070b14',
      bgHeader: 'rgba(15, 23, 42, 0.95)',
      bgSidebar: 'rgba(15, 23, 42, 0.98)',
      bgCard: 'rgba(15, 23, 42, 0.85)',
      bgCardHover: 'rgba(30, 41, 59, 0.9)',
      border: 'rgba(51, 65, 85, 0.7)',
      borderHover: 'rgba(217, 119, 6, 0.6)',
      accent: '#f59e0b',
      accentHover: '#d97706',
      accentLight: 'rgba(245, 158, 11, 0.15)',
      accentText: '#fbbf24',
      accentGlow: 'rgba(245, 158, 11, 0.4)',
      secondaryAccent: '#06b6d4',
      textPrimary: '#f8fafc',
      textSecondary: '#cbd5e1',
      textMuted: '#64748b',
      goldTone: '#fbbf24',
      glowShadow: '0 0 20px rgba(245, 158, 11, 0.25)'
    },
    previewColors: ['#070b14', '#0f172a', '#f59e0b', '#06b6d4']
  },
  {
    id: 'imperial_emerald',
    name: 'الزمرد الإمبراطوري (أخضر ملكي)',
    nameEn: 'Imperial Emerald & Mint',
    category: 'nature',
    description: 'خلفيات بلون الزمرد الداكن الفاخر مع لمسات نعناع مضيئة وتذهيب راقٍ يمنح راحة فائقة للعين.',
    isDark: true,
    colors: {
      bgMain: '#03140e',
      bgMainGradientStart: '#042217',
      bgMainGradientMid: '#062d1f',
      bgMainGradientEnd: '#03140e',
      bgHeader: 'rgba(4, 34, 23, 0.95)',
      bgSidebar: 'rgba(3, 27, 18, 0.98)',
      bgCard: 'rgba(5, 41, 28, 0.85)',
      bgCardHover: 'rgba(8, 56, 38, 0.9)',
      border: 'rgba(16, 185, 129, 0.3)',
      borderHover: 'rgba(52, 211, 153, 0.7)',
      accent: '#10b981',
      accentHover: '#059669',
      accentLight: 'rgba(16, 185, 129, 0.18)',
      accentText: '#34d399',
      accentGlow: 'rgba(16, 185, 129, 0.45)',
      secondaryAccent: '#f59e0b',
      textPrimary: '#f0fdf4',
      textSecondary: '#a7f3d0',
      textMuted: '#4ade80',
      goldTone: '#fcd34d',
      glowShadow: '0 0 20px rgba(16, 185, 129, 0.3)'
    },
    previewColors: ['#03140e', '#062d1f', '#10b981', '#34d399']
  },
  {
    id: 'crimson_ruby',
    name: 'العقيق الياقوتي (روبي وذهب)',
    nameEn: 'Crimson Ruby Velvet',
    category: 'luxury',
    description: 'طابع ملكي أحمر داكن ومخملي يجمع بين هيبة الياقوت القرمزي وبريق الفضة والذهب.',
    isDark: true,
    colors: {
      bgMain: '#140407',
      bgMainGradientStart: '#20070c',
      bgMainGradientMid: '#2d0912',
      bgMainGradientEnd: '#140407',
      bgHeader: 'rgba(32, 7, 12, 0.95)',
      bgSidebar: 'rgba(25, 5, 10, 0.98)',
      bgCard: 'rgba(40, 10, 17, 0.85)',
      bgCardHover: 'rgba(55, 14, 24, 0.9)',
      border: 'rgba(244, 63, 94, 0.35)',
      borderHover: 'rgba(251, 113, 133, 0.7)',
      accent: '#f43f5e',
      accentHover: '#e11d48',
      accentLight: 'rgba(244, 63, 94, 0.18)',
      accentText: '#fb7185',
      accentGlow: 'rgba(244, 63, 94, 0.45)',
      secondaryAccent: '#fbbf24',
      textPrimary: '#fff1f2',
      textSecondary: '#fecdd3',
      textMuted: '#fda4af',
      goldTone: '#fbbf24',
      glowShadow: '0 0 20px rgba(244, 63, 94, 0.3)'
    },
    previewColors: ['#140407', '#2d0912', '#f43f5e', '#fbbf24']
  },
  {
    id: 'oceanic_cyan',
    name: 'الفيروزي المحيطي (تيركواز ونيلي)',
    nameEn: 'Oceanic Cyan Abyss',
    category: 'modern',
    description: 'أعماق المحيط الفيروزية مع لمعان سايان كهربائي وتدرجات نيلي هادئة وعصرية.',
    isDark: true,
    colors: {
      bgMain: '#031219',
      bgMainGradientStart: '#041d28',
      bgMainGradientMid: '#062837',
      bgMainGradientEnd: '#031219',
      bgHeader: 'rgba(4, 29, 40, 0.95)',
      bgSidebar: 'rgba(3, 22, 31, 0.98)',
      bgCard: 'rgba(6, 38, 52, 0.85)',
      bgCardHover: 'rgba(9, 52, 70, 0.9)',
      border: 'rgba(6, 182, 212, 0.35)',
      borderHover: 'rgba(34, 211, 238, 0.7)',
      accent: '#06b6d4',
      accentHover: '#0891b2',
      accentLight: 'rgba(6, 182, 212, 0.18)',
      accentText: '#22d3ee',
      accentGlow: 'rgba(6, 182, 212, 0.45)',
      secondaryAccent: '#3b82f6',
      textPrimary: '#ecfeff',
      textSecondary: '#cffafe',
      textMuted: '#67e8f9',
      goldTone: '#fde047',
      glowShadow: '0 0 20px rgba(6, 182, 212, 0.3)'
    },
    previewColors: ['#031219', '#062837', '#06b6d4', '#22d3ee']
  },
  {
    id: 'carbon_gold',
    name: 'الذهب الأسود النبيل (أونيكس وتيتانيوم)',
    nameEn: 'Carbon Onyx & 24K Gold',
    category: 'luxury',
    description: 'خلفية سوداء نقية فاحمة (Onyx) متباينة مع ذهب خالص عيار 24 ولمسات تيتانيوم مصقولة.',
    isDark: true,
    colors: {
      bgMain: '#050505',
      bgMainGradientStart: '#0d0d0d',
      bgMainGradientMid: '#141414',
      bgMainGradientEnd: '#050505',
      bgHeader: 'rgba(15, 15, 15, 0.96)',
      bgSidebar: 'rgba(10, 10, 10, 0.98)',
      bgCard: 'rgba(20, 20, 20, 0.88)',
      bgCardHover: 'rgba(32, 32, 32, 0.95)',
      border: 'rgba(234, 179, 8, 0.35)',
      borderHover: 'rgba(250, 204, 21, 0.8)',
      accent: '#eab308',
      accentHover: '#ca8a04',
      accentLight: 'rgba(234, 179, 8, 0.2)',
      accentText: '#facc15',
      accentGlow: 'rgba(234, 179, 8, 0.5)',
      secondaryAccent: '#f59e0b',
      textPrimary: '#ffffff',
      textSecondary: '#e2e8f0',
      textMuted: '#94a3b8',
      goldTone: '#facc15',
      glowShadow: '0 0 22px rgba(234, 179, 8, 0.35)'
    },
    previewColors: ['#050505', '#141414', '#eab308', '#facc15']
  },
  {
    id: 'amethyst_purple',
    name: 'الأرجواني الملكي (أميثيست ونيون)',
    nameEn: 'Royal Amethyst & Violet',
    category: 'royal',
    description: 'تدرجات بنفسجية وأميثيست باهرة تنبض بالفخامة الرقمية والإبداع التقني.',
    isDark: true,
    colors: {
      bgMain: '#0f051d',
      bgMainGradientStart: '#18092d',
      bgMainGradientMid: '#220d3e',
      bgMainGradientEnd: '#0f051d',
      bgHeader: 'rgba(24, 9, 45, 0.95)',
      bgSidebar: 'rgba(18, 6, 35, 0.98)',
      bgCard: 'rgba(32, 13, 58, 0.85)',
      bgCardHover: 'rgba(46, 19, 82, 0.9)',
      border: 'rgba(168, 85, 247, 0.35)',
      borderHover: 'rgba(192, 132, 252, 0.7)',
      accent: '#a855f7',
      accentHover: '#9333ea',
      accentLight: 'rgba(168, 85, 247, 0.18)',
      accentText: '#c084fc',
      accentGlow: 'rgba(168, 85, 247, 0.45)',
      secondaryAccent: '#f43f5e',
      textPrimary: '#faf5ff',
      textSecondary: '#e9d5ff',
      textMuted: '#c084fc',
      goldTone: '#fcd34d',
      glowShadow: '0 0 20px rgba(168, 85, 247, 0.3)'
    },
    previewColors: ['#0f051d', '#220d3e', '#a855f7', '#c084fc']
  },
  {
    id: 'warm_amber',
    name: 'الكهرمان والبرونز الملكي (عسلي دافئ)',
    nameEn: 'Warm Amber & Bronze',
    category: 'luxury',
    description: 'درجات الكهرمان الدافئ وخشب البن الداكن مع عسلي ذهبي فائق الرقي والأناقة.',
    isDark: true,
    colors: {
      bgMain: '#140c04',
      bgMainGradientStart: '#201306',
      bgMainGradientMid: '#2d1b09',
      bgMainGradientEnd: '#140c04',
      bgHeader: 'rgba(32, 19, 6, 0.95)',
      bgSidebar: 'rgba(24, 14, 4, 0.98)',
      bgCard: 'rgba(40, 24, 8, 0.85)',
      bgCardHover: 'rgba(56, 34, 12, 0.9)',
      border: 'rgba(217, 119, 6, 0.35)',
      borderHover: 'rgba(245, 158, 11, 0.7)',
      accent: '#f59e0b',
      accentHover: '#d97706',
      accentLight: 'rgba(245, 158, 11, 0.18)',
      accentText: '#fbbf24',
      accentGlow: 'rgba(245, 158, 11, 0.45)',
      secondaryAccent: '#10b981',
      textPrimary: '#fffbeb',
      textSecondary: '#fef3c7',
      textMuted: '#fde68a',
      goldTone: '#fbbf24',
      glowShadow: '0 0 20px rgba(245, 158, 11, 0.3)'
    },
    previewColors: ['#140c04', '#2d1b09', '#f59e0b', '#fbbf24']
  },
  {
    id: 'cyber_neon',
    name: 'السايان السيبراني (فضاء وأزرق كهربائي)',
    nameEn: 'Cyber Neon & Deep Space',
    category: 'futuristic',
    description: 'فضاء كوني أزرق عميق بنبضات كهربائية ساطعة مناسب لبيئات المعامل والتقنية الحديثة.',
    isDark: true,
    colors: {
      bgMain: '#050914',
      bgMainGradientStart: '#091228',
      bgMainGradientMid: '#0e1c3e',
      bgMainGradientEnd: '#050914',
      bgHeader: 'rgba(9, 18, 40, 0.95)',
      bgSidebar: 'rgba(7, 14, 30, 0.98)',
      bgCard: 'rgba(13, 26, 56, 0.85)',
      bgCardHover: 'rgba(19, 38, 80, 0.9)',
      border: 'rgba(56, 189, 248, 0.35)',
      borderHover: 'rgba(96, 165, 250, 0.7)',
      accent: '#38bdf8',
      accentHover: '#0284c7',
      accentLight: 'rgba(56, 189, 248, 0.18)',
      accentText: '#7dd3fc',
      accentGlow: 'rgba(56, 189, 248, 0.45)',
      secondaryAccent: '#818cf8',
      textPrimary: '#f0f9ff',
      textSecondary: '#e0f2fe',
      textMuted: '#93c5fd',
      goldTone: '#38bdf8',
      glowShadow: '0 0 20px rgba(56, 189, 248, 0.3)'
    },
    previewColors: ['#050914', '#0e1c3e', '#38bdf8', '#818cf8']
  },
  {
    id: 'diamond_titanium',
    name: 'الرمادي التيتانيومي (فضي ماسي وجليدي)',
    nameEn: 'Diamond Titanium & Slate',
    category: 'modern',
    description: 'طابع معدني رزين يجمع بين التيتانيوم الجرافيتي والرمادي الداكن ولمسات أزرق جليدي.',
    isDark: true,
    colors: {
      bgMain: '#090d16',
      bgMainGradientStart: '#0f172a',
      bgMainGradientMid: '#1e293b',
      bgMainGradientEnd: '#090d16',
      bgHeader: 'rgba(15, 23, 42, 0.95)',
      bgSidebar: 'rgba(11, 17, 30, 0.98)',
      bgCard: 'rgba(23, 33, 50, 0.85)',
      bgCardHover: 'rgba(30, 41, 59, 0.9)',
      border: 'rgba(148, 163, 184, 0.35)',
      borderHover: 'rgba(203, 213, 225, 0.7)',
      accent: '#94a3b8',
      accentHover: '#64748b',
      accentLight: 'rgba(148, 163, 184, 0.18)',
      accentText: '#cbd5e1',
      accentGlow: 'rgba(148, 163, 184, 0.4)',
      secondaryAccent: '#38bdf8',
      textPrimary: '#f8fafc',
      textSecondary: '#e2e8f0',
      textMuted: '#94a3b8',
      goldTone: '#cbd5e1',
      glowShadow: '0 0 20px rgba(148, 163, 184, 0.25)'
    },
    previewColors: ['#090d16', '#1e293b', '#94a3b8', '#38bdf8']
  },
  {
    id: 'executive_light',
    name: 'النمط الفاتح التنفيذي (سحابي ناصع وكحلي)',
    nameEn: 'Executive Clean Light Mode',
    category: 'light',
    description: 'نمط فاتح عصري عالي التباين للعمل المكتبي والنهاري بخلفية سحابية بيضاء وأطر كحلية ملكية.',
    isDark: false,
    colors: {
      bgMain: '#f1f5f9',
      bgMainGradientStart: '#ffffff',
      bgMainGradientMid: '#f8fafc',
      bgMainGradientEnd: '#f1f5f9',
      bgHeader: 'rgba(255, 255, 255, 0.95)',
      bgSidebar: 'rgba(248, 250, 252, 0.98)',
      bgCard: 'rgba(255, 255, 255, 0.95)',
      bgCardHover: 'rgba(241, 245, 249, 1)',
      border: 'rgba(203, 213, 225, 0.9)',
      borderHover: 'rgba(217, 119, 6, 0.8)',
      accent: '#d97706',
      accentHover: '#b45309',
      accentLight: 'rgba(217, 119, 6, 0.12)',
      accentText: '#b45309',
      accentGlow: 'rgba(217, 119, 6, 0.3)',
      secondaryAccent: '#0284c7',
      textPrimary: '#0f172a',
      textSecondary: '#334155',
      textMuted: '#64748b',
      goldTone: '#d97706',
      glowShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
    },
    previewColors: ['#ffffff', '#f1f5f9', '#d97706', '#0f172a']
  }
];

interface ThemeContextType {
  currentTheme: string;
  themeConfig: ThemeConfig;
  allThemes: ThemeConfig[];
  setTheme: (themeId: string) => void;
  resetToDefault: () => void;
  isThemeStudioOpen: boolean;
  setIsThemeStudioOpen: (open: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'nagah_theme_preset';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentThemeState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && AVAILABLE_THEMES.some(t => t.id === saved)) {
        return saved;
      }
    } catch (e) {
      // ignore
    }
    return 'royal_sapphire';
  });

  const [isThemeStudioOpen, setIsThemeStudioOpen] = useState<boolean>(false);

  const themeConfig = useMemo(() => {
    return AVAILABLE_THEMES.find(t => t.id === currentTheme) || AVAILABLE_THEMES[0];
  }, [currentTheme]);

  const setTheme = useCallback((themeId: string) => {
    const found = AVAILABLE_THEMES.find(t => t.id === themeId);
    if (!found) return;
    setCurrentThemeState(themeId);
    try {
      localStorage.setItem(STORAGE_KEY, themeId);
    } catch (e) {
      // ignore
    }
  }, []);

  const resetToDefault = useCallback(() => {
    setTheme('royal_sapphire');
  }, [setTheme]);

  // Apply theme to DOM and CSS custom variables
  useEffect(() => {
    const root = document.documentElement;
    const colors = themeConfig.colors;

    // Apply data-theme attribute
    root.setAttribute('data-theme', themeConfig.id);
    root.setAttribute('data-color-mode', themeConfig.isDark ? 'dark' : 'light');

    // Update CSS variables
    root.style.setProperty('--theme-bg-main', colors.bgMain);
    root.style.setProperty('--theme-bg-gradient-start', colors.bgMainGradientStart);
    root.style.setProperty('--theme-bg-gradient-mid', colors.bgMainGradientMid);
    root.style.setProperty('--theme-bg-gradient-end', colors.bgMainGradientEnd);
    root.style.setProperty('--theme-bg-header', colors.bgHeader);
    root.style.setProperty('--theme-bg-sidebar', colors.bgSidebar);
    root.style.setProperty('--theme-bg-card', colors.bgCard);
    root.style.setProperty('--theme-bg-card-hover', colors.bgCardHover);
    root.style.setProperty('--theme-border', colors.border);
    root.style.setProperty('--theme-border-hover', colors.borderHover);
    root.style.setProperty('--theme-accent', colors.accent);
    root.style.setProperty('--theme-accent-hover', colors.accentHover);
    root.style.setProperty('--theme-accent-light', colors.accentLight);
    root.style.setProperty('--theme-accent-text', colors.accentText);
    root.style.setProperty('--theme-accent-glow', colors.accentGlow);
    root.style.setProperty('--theme-secondary-accent', colors.secondaryAccent);
    root.style.setProperty('--theme-text-primary', colors.textPrimary);
    root.style.setProperty('--theme-text-secondary', colors.textSecondary);
    root.style.setProperty('--theme-text-muted', colors.textMuted);
    root.style.setProperty('--theme-gold-tone', colors.goldTone);
    root.style.setProperty('--theme-glow-shadow', colors.glowShadow);

    // Also update meta theme-color for mobile browsers
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', colors.bgMain);
    }
  }, [themeConfig]);

  // Sync across tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue && AVAILABLE_THEMES.some(t => t.id === e.newValue)) {
        setCurrentThemeState(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        currentTheme,
        themeConfig,
        allThemes: AVAILABLE_THEMES,
        setTheme,
        resetToDefault,
        isThemeStudioOpen,
        setIsThemeStudioOpen
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
