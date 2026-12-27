// Theme Manager for Shaghal
// Manages system-wide dynamic color palette, branding tokens, and workshop identity settings

export const DEFAULT_THEME_COLOR = "#247DB6";
// Old product defaults: branches that never picked a colour still have these saved.
const LEGACY_DEFAULT_COLORS = ["#10b981", "#21c87a"];

export function normalizeThemeColor(hexColor) {
  if (!hexColor || !hexColor.startsWith("#")) return DEFAULT_THEME_COLOR;
  return LEGACY_DEFAULT_COLORS.includes(hexColor.toLowerCase()) ? DEFAULT_THEME_COLOR : hexColor;
}

export const PRESET_PALETTES = [
  {
    id: "shaghal",
    nameAr: "أزرق شغال (الافتراضي)",
    nameEn: "Shaghal Blue (Default)",
    color: DEFAULT_THEME_COLOR,
    soft: "#D7EDF6",
    hover: "#1D6A9E",
    darkHover: "#54A5D3",
    description: "الهوية الأساسية المعتمدة لمنظومة شغال"
  },
  {
    id: "emerald",
    nameAr: "أخضر زمردي",
    nameEn: "Emerald Green",
    color: "#059669",
    soft: "#ecfdf5",
    hover: "#047857",
    darkHover: "#34d399",
    description: "طابع أخضر هادئ لمراكز الصيانة والعناية بالسيارات"
  },
  {
    id: "volt",
    nameAr: "أخضر ليموني رياضي",
    nameEn: "Volt Lime Neon",
    color: "#84cc16",
    soft: "#f7fee7",
    hover: "#65a30d",
    darkHover: "#a3e635",
    description: "طابع عصري رياضي مفعم بالحيوية لمراكز العناية الفائقة"
  },
  {
    id: "sapphire",
    nameAr: "أزرق ملكي كلاسيكي",
    nameEn: "Royal Sapphire Blue",
    color: "#2563eb",
    soft: "#eff6ff",
    hover: "#1d4ed8",
    darkHover: "#60a5fa",
    description: "مظهر رسمي تقني موثوق لمراكز الصيانة المعتمدة والوكالات"
  },
  {
    id: "ruby",
    nameAr: "أحمر سباقات ديناميكي",
    nameEn: "Speed Ruby Red",
    color: "#ef4444",
    soft: "#fef2f2",
    hover: "#dc2626",
    darkHover: "#f87171",
    description: "طابع جريء ومتحمس لمراكز التعديل وضبط المحركات"
  },
  {
    id: "amber",
    nameAr: "ذهبي كهرماني فخم",
    nameEn: "Amber Gold Luxury",
    color: "#f59e0b",
    soft: "#fffbeb",
    hover: "#d97706",
    darkHover: "#fbbf24",
    description: "فخامة وأناقة تليق بمراكز العناية بالسيارات الفارهة والنانو سيراميك"
  },
  {
    id: "purple",
    nameAr: "بنفسجي إمبراطوري",
    nameEn: "Imperial Violet",
    color: "#8b5cf6",
    soft: "#f5f3ff",
    hover: "#7c3aed",
    darkHover: "#a78bfa",
    description: "مظهر إبداعي مميز لمراكز التلميع الساطع والتظليل"
  },
  {
    id: "cyan",
    nameAr: "تركواز بحري منعش",
    nameEn: "Ocean Cyan Teal",
    color: "#06b6d4",
    soft: "#ecfeff",
    hover: "#0891b2",
    darkHover: "#22d3ee",
    description: "طابع نقي ومنعش لمراكز غسيل ودري كلين السيارات الذاتي"
  },
  {
    id: "orange",
    nameAr: "برتقالي بركاني ناري",
    nameEn: "Blaze Orange",
    color: "#f97316",
    soft: "#fff7ed",
    hover: "#ea580c",
    darkHover: "#fb923c",
    description: "طاقة وحيوية لمراكز خدمات الإطارات والبطاريات السريعة"
  },
  {
    id: "carbon",
    nameAr: "رمادي كربوني داكن",
    nameEn: "Carbon Graphite Slate",
    color: "#475569",
    soft: "#f8fafc",
    hover: "#334155",
    darkHover: "#94a3b8",
    description: "طابع صناعي هادئ ومتزن للمستودعات ومراكز الخدمة الميدانية"
  }
];

const STORAGE_KEY_THEME = "ohda_theme_accent";
const STORAGE_KEY_SETTINGS = "ohda_branch_settings";

/**
 * Helper to adjust hex color lightness
 */
function adjustColorBrightness(hex, percent) {
  let num = parseInt(hex.replace("#", ""), 16);
  let r = (num >> 16) + Math.round(255 * (percent / 100));
  let g = ((num >> 8) & 0x00ff) + Math.round(255 * (percent / 100));
  let b = (num & 0x0000ff) + Math.round(255 * (percent / 100));

  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));

  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * White or dark text, whichever reads better on the accent color
 */
function readableTextColor(hex) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.25 ? "#0F172A" : "#FFFFFF";
}

/**
 * Apply the accent color across CSS variables and document root
 */
export function applyTheme(hexColor, save = true) {
  hexColor = normalizeThemeColor(hexColor);
  const preset = PRESET_PALETTES.find(p => p.color.toLowerCase() === hexColor.toLowerCase());

  const hoverColor = preset?.hover || adjustColorBrightness(hexColor, -15);
  const onAccentColor = readableTextColor(hexColor);
  const activeColor = adjustColorBrightness(hexColor, -25);
  const softColor = preset?.soft || adjustColorBrightness(hexColor, 88);
  const darkSoft = adjustColorBrightness(hexColor, -75);

  const styleId = "ohda-dynamic-theme-vars";
  let styleTag = document.getElementById(styleId);
  if (!styleTag) {
    styleTag = document.createElement("style");
    styleTag.id = styleId;
    document.head.appendChild(styleTag);
  }

  styleTag.innerHTML = `
    :root {
      --color-brand-accent: ${hexColor} !important;
      --color-brand-on-accent: ${onAccentColor} !important;
      --color-brand-soft: ${softColor} !important;
      --p-primary-50: ${softColor} !important;
      --p-primary-500: ${hexColor} !important;
      --p-primary-600: ${hoverColor} !important;
      --p-primary-700: ${activeColor} !important;
      --p-primary-color: ${hexColor} !important;
      --p-primary-hover-color: ${hoverColor} !important;
      --p-primary-active-color: ${activeColor} !important;
      --p-highlight-background: ${softColor} !important;
      --p-highlight-color: ${activeColor} !important;
    }
    .dark {
      --color-brand-accent: ${hexColor} !important;
      --color-brand-on-accent: ${onAccentColor} !important;
      --color-brand-soft: ${darkSoft} !important;
      --p-primary-50: ${darkSoft} !important;
      --p-primary-500: ${hexColor} !important;
      --p-primary-600: ${hoverColor} !important;
      --p-primary-700: ${activeColor} !important;
      --p-primary-color: ${hexColor} !important;
      --p-primary-hover-color: ${hoverColor} !important;
      --p-highlight-background: ${darkSoft} !important;
    }
  `;

  if (save) {
    localStorage.setItem(STORAGE_KEY_THEME, hexColor);
  }
}

/**
 * Read the stored theme color (defaults to Shaghal blue)
 */
export function getStoredThemeColor() {
  try {
    return normalizeThemeColor(localStorage.getItem(STORAGE_KEY_THEME));
  } catch (e) {
    return DEFAULT_THEME_COLOR;
  }
}

/**
 * Get branch custom settings (logo, name, phone, invoice disclaimer, etc.)
 */
export function getBranchSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (raw) return JSON.parse(raw);
  } catch (e) { }

  return {
    branchName: "",
    logoUrl: "",
    slogan: "",
    contactPhone: "",
    whatsapp: "",
    contactEmail: "",
    address: "",
    taxNumber: "",
    crNumber: "",
    warrantyTerms: "الضمان سارٍ لمدة 30 يوماً أو 1,000 كم ضد عيوب التركيب وقطع الغيار الأصلية. لا يشمل الضمان سوء الاستخدام.",
    themeColor: DEFAULT_THEME_COLOR,
    printFormat: "a4",
    currency: "EGP",
    showLogoOnPrint: true
  };
}

/**
 * Get branch currency symbol (e.g. ج.م, ر.س, د.إ, $)
 */
export function getBranchCurrencySymbol(currencyCode = null) {
  const code = currencyCode || getBranchSettings().currency || "EGP";
  switch (code.toUpperCase()) {
    case "EGP": return "ج.م";
    case "SAR": return "ر.س";
    case "AED": return "د.إ";
    case "KWD": return "د.ك";
    case "QAR": return "ر.ق";
    case "USD": return "$";
    default: return code;
  }
}

/**
 * Format any numeric amount with the branch's active currency
 */
export function formatBranchCurrency(amount, currencyCode = null) {
  if (amount == null || isNaN(amount)) return `0 ${getBranchCurrencySymbol(currencyCode)}`;
  const formatted = Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
  return `${formatted} ${getBranchCurrencySymbol(currencyCode)}`;
}
export function saveBranchSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    if (settings.themeColor) {
      applyTheme(settings.themeColor, true);
    }
    // Also update cached user branchName if present
    const rawUser = localStorage.getItem("ohdaUser");
    if (rawUser) {
      const u = JSON.parse(rawUser);
      if (settings.branchName) {
        u.branchName = settings.branchName;
        u.BranchName = settings.branchName;
      }
      localStorage.setItem("ohdaUser", JSON.stringify(u));
    }
  } catch (e) {
    console.error("Error saving branch settings:", e);
  }
}
