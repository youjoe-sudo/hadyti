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
  {
    id: 'noir',
    name: 'أسود وذهبي',
    top: '#241F1A',
    mid: '#12100D',
    deep: '#050403',
    accent: '#E8C778',
    accentSoft: '#D9CBB0',
    text: '#F7F1E4',
    paper: '#FBF6EA',
    paperText: '#33291C',
  },
  {
    id: 'lavender',
    name: 'بنفسجي ووردي',
    top: '#2E2140',
    mid: '#1A1226',
    deep: '#0A0711',
    accent: '#D9B8E8',
    accentSoft: '#C9B6DC',
    text: '#F6EFFA',
    paper: '#FBF6FC',
    paperText: '#382B40',
  },
  {
    id: 'teal',
    name: 'تركواز وذهبي',
    top: '#0F3038',
    mid: '#082026',
    deep: '#031013',
    accent: '#CFD9A6',
    accentSoft: '#B9D3CB',
    text: '#EDF7F5',
    paper: '#F5FAF7',
    paperText: '#243633',
  },
  {
    id: 'sunset',
    name: 'غروب وذهبي',
    top: '#3D1B1B',
    mid: '#2A1010',
    deep: '#120606',
    accent: '#F0B27A',
    accentSoft: '#E7C3A8',
    text: '#FDF0E6',
    paper: '#FEF7F1',
    paperText: '#3F2A22',
  },
  {
    id: 'olive',
    name: 'زيتي وكريمي',
    top: '#2A2C1B',
    mid: '#171910',
    deep: '#080906',
    accent: '#D5C98C',
    accentSoft: '#CBC8A8',
    text: '#F6F5E8',
    paper: '#FBF9EE',
    paperText: '#31301F',
  },
];

export const GIFT_FONTS = [
  { id: 'messiri', name: 'المصيري', cls: 'font-messiri', note: 'أنيق وواضح' },
  { id: 'ruqaa', name: 'عارف رقعة', cls: 'font-ruqaa', note: 'كلاسيكي بخط اليد' },
  { id: 'rakkas', name: 'رقّاص', cls: 'font-rakkas', note: 'عريض وقوي' },
  { id: 'katibeh', name: 'كاتبة', cls: 'font-katibeh', note: 'كاليجرافي رفيع' },
  { id: 'marhey', name: 'مرحّي', cls: 'font-marhey', note: 'مرِح وشبابي' },
  { id: 'kufi', name: 'ريم كوفي', cls: 'font-kufi', note: 'هندسي مودرن' },
  { id: 'amiri', name: 'أميري', cls: 'font-serifAr', note: 'كلاسيكي هادي' },
  { id: 'quran', name: 'أميري قرآن', cls: 'font-quran', note: 'مصحفي فخم' },
  { id: 'lalezar', name: 'لاله زار', cls: 'font-lalezar', note: 'عريض وملفت' },
  { id: 'cairo', name: 'القاهرة', cls: 'font-cairo', note: 'بسيط وواضح' },
] as const;

export const GIFT_COVERS = [
  { id: 'classic', name: 'ظرف كلاسيك', note: 'ورق كريمي وذهبي' },
  { id: 'wax', name: 'ختم الشمع', note: 'غامق وفخم' },
  { id: 'ribbon', name: 'شريطة دهبي', note: 'فيونكة دهبي' },
  { id: 'night', name: 'ليل ونجوم', note: 'نجوم على كحلي' },
] as const;

export function coverById(id: string | null | undefined) {
  return GIFT_COVERS.find((c) => c.id === id) ?? GIFT_COVERS[0];
}

export function themeById(id: string | null | undefined): GiftTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function fontById(id: string | null | undefined) {
  return GIFT_FONTS.find((f) => f.id === id) ?? GIFT_FONTS[0];
}
