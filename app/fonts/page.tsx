import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'خطوط عربية', robots: { index: false, follow: false } };

const FACES = [
  { cls: 'font-ruqaa', name: 'عارف رقعة', latin: 'Aref Ruqaa', note: 'الحالي — خط يد كلاسيكي، حروفه رقيقة' },
  { cls: 'font-messiri', name: 'المصيري', latin: 'El Messiri', note: 'حديث وأنيق، واضح جدًا في الأحجام الصغيرة' },
  { cls: 'font-rakkas', name: 'رقّاص', latin: 'Rakkas', note: 'عريض وقوي، بيشد العين في الأسماء الكبيرة' },
  { cls: 'font-katibeh', name: 'كاتبة', latin: 'Katibeh', note: 'كاليجرافي شرقي، رفيع وحسّاس' },
  { cls: 'font-marhey', name: 'مرحّي', latin: 'Marhey', note: 'مرِح وشبابي، مناسب للهدايا الخفيفة' },
  { cls: 'font-kufi', name: 'ريم كوفي', latin: 'Reem Kufi', note: 'كوفي هندسي، نظيف ومودرن' },
  { cls: 'font-cairo', name: 'القاهرة', latin: 'Cairo', note: 'خط واجهات عصري، ثقيل وواضح' },
  { cls: 'font-quran', name: 'أميري قرآن', latin: 'Amiri Quran', note: 'نسخ مصحفي، فخم للجواب' },
];

export default function FontsPage() {
  return (
    <div className="min-h-screen bg-[#120709] px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <p className="font-marcellus text-[11px] uppercase tracking-[0.45em] text-[#D8B978]/70">hadyti · arabic faces</p>
        <h1 className="mt-3 font-messiri text-[30px] text-[#F6EBD6]">مقارنة الخطوط العربية</h1>
        <p className="mt-2 text-[13px] text-[#E3C9A0]/60">نفس الاسم ونفس السطر في كل خط. اختار اللي يعجبك ونعممه.</p>

        <div className="mt-9 space-y-4">
          {FACES.map((f) => (
            <div key={f.cls} className="rounded-2xl border border-[#E0B04A]/20 bg-[#1B080E]/70 p-6">
              <div className="flex items-baseline justify-between">
                <span className="font-marcellus text-[11px] uppercase tracking-[0.3em] text-[#D8B978]/60">{f.latin}</span>
                <span className="font-sans text-[11.5px] text-[#E3C9A0]/40">{f.name}</span>
              </div>
              <p className={`${f.cls} mt-3 text-[46px] leading-[1.5] text-[#F6EBD6]`}>سارة</p>
              <p className={`${f.cls} mt-1 text-[19px] leading-[1.9] text-[#EBCF9E]/85`}>
                كل سنة وانتِ أقرب حاجة لقلبي، وكل سنة بحبك أكتر من اللي قبلها.
              </p>
              <p className="mt-3 font-sans text-[11.5px] text-[#E3C9A0]/40">{f.note}</p>
            </div>
          ))}
        </div>

        <p className="mt-10 text-center font-marcellus text-[11px] uppercase tracking-[0.35em] text-[#D8B978]/40">hadyti</p>
      </div>
    </div>
  );
}
