// Types for the husn_en.json dataset format
export interface HusnItem {
  ID: number;
  ARABIC_TEXT?: string;
  Text?: string; // some entries use 'Text' instead of 'ARABIC_TEXT'
  LANGUAGE_ARABIC_TRANSLATED_TEXT?: string;
  TRANSLATED_TEXT?: string;
  REPEAT?: number;
  AUDIO?: string;
  SUBTITLE?: string;
}

export interface HusnCategory {
  ID: number;
  TITLE: string;
  AUDIO_URL?: string;
  TEXT: HusnItem[];
}

// Icon + color mapping for Macro-categories
const MACRO_STYLES: Record<string, { icon: string; color: string }> = {
  "Matin": { icon: 'sunny-outline', color: '#F59E0B' },
  "Soir": { icon: 'partly-sunny-outline', color: '#E07B39' },
  "Nuit": { icon: 'moon-outline', color: '#8B5CF6' },
  "Vêtements": { icon: 'shirt-outline', color: '#9333EA' },
  "Toilettes": { icon: 'water-outline', color: '#06B6D4' },
  "Ablutions": { icon: 'water-outline', color: '#0EA5E9' },
  "Maison": { icon: 'home-outline', color: '#6D28D9' },
  "Mosquée": { icon: 'moon-outline', color: '#10B981' },
  "Adhan": { icon: 'megaphone-outline', color: '#059669' },
  "Prière (Salat)": { icon: 'time-outline', color: '#10B981' },
  "Hajj & Omra": { icon: 'globe-outline', color: '#059669' },
  "Voyage": { icon: 'airplane-outline', color: '#0EA5E9' },
  "Maladie": { icon: 'medkit-outline', color: '#EC4899' },
  "Décès": { icon: 'rose-outline', color: '#374151' },
  "Météo": { icon: 'rainy-outline', color: '#0284C7' },
  "Nature": { icon: 'leaf-outline', color: '#84CC16' },
  "Jeûne": { icon: 'restaurant-outline', color: '#F97316' },
  "Repas": { icon: 'fast-food-outline', color: '#F59E0B' },
  "Salutations": { icon: 'chatbubbles-outline', color: '#3B82F6' },
  "Relations Sociales": { icon: 'people-outline', color: '#0D9488' },
  "Émotions & Difficultés": { icon: 'heart-half-outline', color: '#64748B' },
  "Protection": { icon: 'shield-checkmark-outline', color: '#4F46E5' },
  "Repentir": { icon: 'leaf-outline', color: '#10B981' },
  "Coran & Rappels": { icon: 'book-outline', color: '#7C3AED' },
  "Invocations Diverses": { icon: 'bookmarks-outline', color: '#2563EB' }
};

export function getCategoryStyle(title: string): { icon: string; color: string } {
  return MACRO_STYLES[title] || { icon: 'bookmarks-outline', color: '#2563EB' };
}

