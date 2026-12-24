export type GiftTheme = {
  id: string;
  name: string;
  top: string;
  mid: string;
  deep: string;
  accent: string;
  accentSoft: string;
  text: string;
  paper: string;
  paperText: string;
};

export const THEMES: GiftTheme[] = [
  {
    id: 'burgundy',
    name: 'نبيتي وذهبي',
    top: '#3A1220',
    mid: '#1B080E',
    deep: '#0A0406',
    accent: '#E0B04A',
    accentSoft: '#E3C9A0',
    text: '#F6EBD6',
    paper: '#FBF5E8',
    paperText: '#3B2F22',
  },
  {
    id: 'midnight',
    name: 'كحلي وفضي',
    top: '#16213A',
    mid: '#0C1220',
    deep: '#05070D',
    accent: '#C9D3E6',
    accentSoft: '#AEBBD4',
    text: '#F2F5FA',
    paper: '#F7F8FB',
    paperText: '#2A3242',
  },
  {
    id: 'rose',
    name: 'وردي وذهبي',
    top: '#4A1C2B',
    mid: '#2A0E18',
    deep: '#12060A',
    accent: '#E8B7B7',
    accentSoft: '#E7C9C9',
    text: '#FBEFEF',
    paper: '#FDF4F2',
    paperText: '#43302F',
  },
  {
    id: 'emerald',
    name: 'أخضر وذهبي',
    top: '#12302A',
    mid: '#0A1C18',
    deep: '#040B09',
    accent: '#D8C68A',
    accentSoft: '#CBD9BC',
    text: '#F1F7F2',
    paper: '#F7F8F1',
    paperText: '#2C3A31',
  },
];

export const GIFT_FONTS = [
  { id: 'messiri', name: 'المصيري', cls: 'font-messiri', note: 'أنيق وواضح' },
  { id: 'ruqaa', name: 'عارف رقعة', cls: 'font-ruqaa', note: 'كلاسيكي بخط اليد' },
  { id: 'rakkas', name: 'رقّاص', cls: 'font-rakkas', note: 'عريض وقوي' },
  { id: 'katibeh', name: 'كاتبة', cls: 'font-katibeh', note: 'كاليجرافي رفيع' },
  { id: 'marhey', name: 'مرحّي', cls: 'font-marhey', note: 'مرِح وشبابي' },
  { id: 'kufi', name: 'ريم كوفي', cls: 'font-kufi', note: 'هندسي مودرن' },
] as const;

export function themeById(id: string | null | undefined): GiftTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function fontById(id: string | null | undefined) {
  return GIFT_FONTS.find((f) => f.id === id) ?? GIFT_FONTS[0];
}
