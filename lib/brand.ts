export const BRAND = {
  name: 'هديتي',
  latin: 'HADYTI',
  handle: '@hadyti.eg',
  email: 'mohamed.a.a.fatah2010+hadyti@gmail.com',
  vodafoneCash: '01285536282',
  instapay: 'abdelfata726@instapay',
  instagram: 'https://instagram.com/hadyti.eg',
  tiktok: 'https://tiktok.com/@hadyti.eg',
};

export type PackageId = 'classic' | 'plus' | 'premium';

export type Package = {
  id: PackageId;
  name: string;
  price: number;
  tagline: string;
  features: string[];
  highlight?: boolean;
};

export const PACKAGES: Package[] = [
  {
    id: 'classic',
    name: 'الهدية الأساسية',
    price: 150,
    tagline: 'لو عايز تقول حاجة حلوة بشكل مرتب',
    features: [
      'رسالة مكتوبة بخط حلو',
      'حتى ٣ صور',
      'أغنية من اختيارك',
      'لينك هدية بيفتح في الوقت اللي تحدده',
    ],
  },
  {
    id: 'plus',
    name: 'الهدية المميزة',
    price: 200,
    tagline: 'الأكثر طلبًا — هدية كاملة الشكل',
    highlight: true,
    features: [
      'رسالة مكتوبة بخط حلو',
      'حتى ٦ صور',
      'أغنية من اختيارك',
      'تصميم غلاف مخصوص للهدية',
      'لينك هدية بيفتح في الوقت اللي تحدده',
    ],
  },
  {
    id: 'premium',
    name: 'الهدية الفاخرة',
    price: 350,
    tagline: 'لما تكون المناسبة كبيرة',
    features: [
      'كل حاجة في المميزة',
      'فيديو قصير بيتصمم مخصوص',
      'ألوان وتفاصيل على ذوقك',
      'أولوية في التسليم',
    ],
  },
];

export function packageById(id: string): Package {
  return PACKAGES.find((p) => p.id === id) ?? PACKAGES[0];
}

export type OrderStatus = 'new' | 'paid' | 'building' | 'ready' | 'delivered' | 'cancelled';

export const STATUS_FLOW: { id: OrderStatus; label: string; short: string }[] = [
  { id: 'new', label: 'طلب جديد — مستني التحويل', short: 'جديد' },
  { id: 'paid', label: 'تم الدفع — جاري التجهيز', short: 'مدفوع' },
  { id: 'building', label: 'بنشتغل على الهدية', short: 'قيد التجهيز' },
  { id: 'ready', label: 'الهدية جاهزة', short: 'جاهزة' },
  { id: 'delivered', label: 'تم التسليم', short: 'اتسلمت' },
];

export const STATUS_META: Record<OrderStatus, { label: string; className: string }> = {
  new: { label: 'جديد', className: 'bg-cream/10 text-cream border-cream/20' },
  paid: { label: 'مدفوع', className: 'bg-gold/15 text-gold-light border-gold/40' },
  building: { label: 'قيد التجهيز', className: 'bg-[#4B6BB7]/15 text-[#A9BEEB] border-[#4B6BB7]/40' },
  ready: { label: 'جاهزة', className: 'bg-[#2E7D5B]/20 text-[#9BE0BE] border-[#2E7D5B]/50' },
  delivered: { label: 'اتسلمت', className: 'bg-cream/10 text-cream-dim border-cream/20' },
  cancelled: { label: 'مرفوضة', className: 'bg-[#8C2F39]/20 text-[#E6A3A9] border-[#8C2F39]/50' },
};

export type Song = { id: string; title: string; artist: string };

export const SONGS: Song[] = [
  { id: 'tamly-maak', title: 'تملي معاك', artist: 'عمرو دياب' },
  { id: 'noor-el-ain', title: 'نور العين', artist: 'عمرو دياب' },
  { id: 'bahebbak-waheshtini', title: 'بحبك وحشتيني', artist: 'حسين الجسمي' },
  { id: 'al-bal', title: 'عالبال', artist: 'نانسي عجرم' },
  { id: 'mfish-mennak', title: 'مفيش منك', artist: 'محمد حماقي' },
  { id: 'ana-law-esht', title: 'أنا لو عشت', artist: 'وائل كفوري' },
  { id: 'lesa-faker', title: 'لسه فاكر', artist: 'ماجد المهندس' },
  { id: 'bahebbak', title: 'بحبك', artist: 'تامر حسني' },
  { id: 'waad-alaya', title: 'وعد عليا', artist: 'رامي صبري' },
  { id: 'ya-mesahhar', title: 'يا مسهرني', artist: 'أم كلثوم' },
  { id: 'enta-el-habib', title: 'إنت الحبيب', artist: 'نجاة الصغيرة' },
  { id: 'habibti', title: 'حبيبتي', artist: 'محمد منير' },
];

export function songById(id: string): Song | undefined {
  return SONGS.find((s) => s.id === id);
}
