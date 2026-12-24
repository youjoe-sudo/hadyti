import Link from 'next/link';
import AdminSubmit from '@/components/AdminSubmit';
import AdminNav from '@/components/AdminNav';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';
import { listAllSongs } from '@/lib/songs';
import { addLibrarySong, deleteLibrarySong, toggleLibrarySong, updateLibrarySong } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'مكتبة الأغاني', robots: { index: false, follow: false } };

const BASE = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ewlrxgvkmjcvqmjmhwsh.supabase.co';

const MESSAGES: Record<string, string> = {
  title: 'اكتب اسم الأغنية الأول (حرفين على الأقل).',
  nofile: 'اختار ملف الصوت قبل ما تضيف.',
  size: 'الملف أكبر من ٢٠ ميجا — اضغط الأغنية بجودة أقل وارفعها تاني.',
  upload: 'الملف موصلش للتخزين. جرّب تاني.',
  db: 'الملف اترفع بس ماعرفناش نحفظ الأغنية. جرّب تاني.',
};

export default async function SongsPage({ searchParams }: { searchParams?: { err?: string; ok?: string; m?: string } }) {
  await requireAdmin();
  const songs = await listAllSongs();
  const db = serviceClient();
  const { data: usageRows } = await db.from('orders').select('song_id');
  const usage = new Map<string, number>();
  for (const r of (usageRows ?? []) as { song_id: string }[]) {
    usage.set(r.song_id, (usage.get(r.song_id) ?? 0) + 1);
  }

  return (
    <div className="min-h-screen bg-navy pb-20">
      <div className="border-b border-white/[0.06] bg-navy-deep/60">
        <div className="container-x flex h-[68px] items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-[13px] text-cream/50 hover:text-cream">← الطلبات</Link>
            <AdminNav active="songs" />
          </div>
          <Link href="/order" className="text-[12.5px] text-cream/40 hover:text-cream">شوف الخطوة زي ما العميل بيشوفها</Link>
        </div>
      </div>

      <div className="container-x pt-8">
        <h1 className="font-display text-[24px] font-semibold text-cream">مكتبة الأغاني</h1>
        <p className="mt-1.5 text-[13px] text-cream/45">
          الأغاني اللي بتظهر للعميل في خطوة «اختار الأغنية». ارفع ملف، اكتب الاسم، وهيظهر في القايمة على طول.
        </p>

        {searchParams?.err && (
          <div className="mt-5 rounded-xl border border-[#8C2F39]/50 bg-[#8C2F39]/10 px-4 py-3 text-[12.5px] text-[#E6A3A9]">
            {MESSAGES[searchParams.err] ?? 'حصلت مشكلة. جرّب تاني.'}{searchParams.m ? ` (${searchParams.m})` : ''}
          </div>
        )}
        {searchParams?.ok && (
          <div className="mt-5 rounded-xl border border-[#2E7D5B]/50 bg-[#2E7D5B]/10 px-4 py-3 text-[12.5px] text-[#9BE0BE]">
            تم. التعديل ظاهر في القايمة على طول.
          </div>
        )}

        {/* add */}
        <form
          action={addLibrarySong}
          className="mt-6 rounded-2xl border border-gold/25 bg-gradient-to-b from-gold/[0.06] to-transparent p-5"
        >
          <p className="text-[14px] font-semibold text-cream">ضيف أغنية جديدة</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="title">اسم الأغنية</label>
              <input id="title" name="title" required maxLength={60} placeholder="مثال: تملي معاك" className="field !py-2.5 text-[13px]" />
            </div>
            <div>
              <label className="field-label" htmlFor="artist">اسم المغني (اختياري)</label>
              <input id="artist" name="artist" maxLength={60} placeholder="اختياري" className="field !py-2.5 text-[13px]" />
            </div>
            <div>
              <label className="field-label" htmlFor="audio">ملف الأغنية</label>
              <input id="audio" name="audio" type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg" required aria-label="ملف الأغنية الجديدة" className="field !py-2 text-[12.5px] file:mr-3 file:rounded-lg file:border-0 file:bg-gold/15 file:px-3 file:py-1.5 file:text-[12px] file:text-gold-light" />
              <p className="mt-1 text-[11px] text-cream/30">MP3 أو M4A أو WAV — لحد ٢٠ ميجا.</p>
            </div>
            <div>
              <label className="field-label" htmlFor="sort">الترتيب (اختياري)</label>
              <input id="sort" name="sort" type="number" min={1} placeholder="آخر القايمة" className="field num !py-2.5 text-[13px]" />
            </div>
          </div>
          <AdminSubmit className="btn-gold mt-4 !py-2.5 !text-[13px]">ضيف الأغنية</AdminSubmit>
          <p className="mt-2 text-[11px] text-cream/25">بيتحفظ على طول، والأغنية بتظهر في القايمة من غير أي خطوة تانية.</p>
        </form>

        {/* library */}
        <div className="mt-7 space-y-2.5">
          {songs.map((s) => {
            const used = usage.get(s.id) ?? 0;
            return (
              <div key={s.id} className={`rounded-2xl border p-4 ${s.active ? 'border-white/10 bg-navy-soft/40' : 'border-white/[0.06] bg-navy-soft/20'}`}>
                <form action={updateLibrarySong} className="grid gap-3 sm:grid-cols-[1.4fr_1fr_auto_auto] sm:items-end">
                  <input type="hidden" name="id" value={s.id} />
                  <div>
                    <label className="field-label">اسم الأغنية</label>
                    <input name="title" defaultValue={s.title} maxLength={60} className="field !py-2 text-[13px]" />
                  </div>
                  <div>
                    <label className="field-label">المغني</label>
                    <input name="artist" defaultValue={s.artist} maxLength={60} placeholder="اختياري" className="field !py-2 text-[13px]" />
                  </div>
                  <div className="w-[86px]">
                    <label className="field-label">الترتيب</label>
                    <input name="sort" type="number" defaultValue={s.sort} min={0} className="field num !py-2 text-[13px]" />
                  </div>
                  <label className="flex items-center gap-2 pb-2 text-[12px] text-cream/60">
                    <input type="checkbox" name="active" defaultChecked={s.active} className="h-4 w-4 accent-[#E0B04A]" />
                    ظاهرة للعميل
                  </label>

                  <div className="sm:col-span-4 flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-3">
                    {s.audio_path ? (
                      <audio controls preload="none" src={`${BASE}/storage/v1/object/public/songs/${s.audio_path}`} className="h-8 w-full max-w-[320px]" />
                    ) : (
                      <span className="text-[11.5px] text-[#E6A3A9]">مفيش ملف صوت — ارفع واحد</span>
                    )}
                    <input name="audio" type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg" aria-label={`استبدل ملف ${s.title}`} className="text-[11.5px] text-cream/50 file:mr-2 file:rounded-lg file:border-0 file:bg-white/10 file:px-2.5 file:py-1 file:text-[11px] file:text-cream/70" />
                    <AdminSubmit className="btn-ghost !px-4 !py-1.5 !text-[12px]">حفظ التعديل</AdminSubmit>
                    <span className="text-[11px] text-cream/30">{used > 0 ? `مستخدمة في ${used} طلب` : 'مش مستخدمة'}</span>
                  </div>
                </form>

                <div className="mt-2 flex items-center gap-2">
                  <form action={toggleLibrarySong}>
                    <input type="hidden" name="id" value={s.id} />
                    <AdminSubmit className="rounded-lg border border-white/10 px-3 py-1 text-[11.5px] text-cream/55 hover:text-cream">
                      {s.active ? 'أوقفها' : 'شغّلها'}
                    </AdminSubmit>
                  </form>
                  <form action={deleteLibrarySong}>
                    <input type="hidden" name="id" value={s.id} />
                    <AdminSubmit className="rounded-lg border border-[#8C2F39]/40 px-3 py-1 text-[11.5px] text-[#E6A3A9] hover:bg-[#8C2F39]/10">
                      {used > 0 ? 'امسحها (هتتوقف)' : 'امسحها'}
                    </AdminSubmit>
                  </form>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-[11.5px] leading-relaxed text-cream/30">
          لو مسحت أغنية مستخدمة في طلبات قديمة، مش بتتمسح — بتتوقف بس، عشان الطلبات القديمة تفضل شغالة.
        </p>
      </div>
    </div>
  );
}
