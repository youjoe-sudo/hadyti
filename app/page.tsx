import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import Countdown from '@/components/Countdown';
import { BRAND, PACKAGES } from '@/lib/brand';
import { egp } from '@/lib/format';

const FEATURES = [
  {
    title: 'بتفتح في ثانية محددة',
    body: 'تختار اليوم والساعة، واللينك يقفل نفسه لحد ما الوقت يوصل — وبعدها يفتح لوحده.',
    icon: (
      <path d="M12 8v4l3 2M12 21a9 9 0 100-18 9 9 0 000 18z" />
    ),
  },
  {
    title: 'رسالة وصور وأغنية',
    body: 'اللي كان بيتقسم على رسايل وصور وستوري، بقى في صفحة واحدة بتفضل موجودة.',
    icon: <path d="M4 6h16v12H4zM4 10h16M9 6v12" />,
  },
  {
    title: 'بتفضل معاه للأبد',
    body: 'اللينك مش بيخلص. يقدر يرجع يفتح الهدية في أي وقت، بعد سنة كمان.',
    icon: <path d="M12 20s-7-4.5-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.5-7 9-7 9z" />,
  },
];

const STEPS = [
  { n: '٠١', title: 'اختار الباقة', body: 'ثلاث باقات حسب عدد الصور والتفاصيل اللي عايزها.' },
  { n: '٠٢', title: 'اكتب وارفع', body: 'اسم اللي هتوصله، رسالتك، صورك، والأغنية اللي بتحبها.' },
  { n: '٠٣', title: 'حدد الوقت', body: 'اليوم والساعة اللي الهدية تفتح فيهم — بالظبط زي ما تحب.' },
  { n: '٠٤', title: 'ادفع وابعت', body: 'فودافون كاش أو إنستاباي، وابعت اللينك لصاحبك في ثانية.' },
];

const FAQ = [
  {
    q: 'الهدية بتوصل إزاي؟',
    a: 'بنبعتلك لينك خاص على واتساب بعد ما نجهزها. انت اللي تبعته لصاحبك في الوقت اللي تحب — أو تقوله يستنى.',
  },
  {
    q: 'أقدر أغير حاجة بعد ما أطلب؟',
    a: 'أيوه، قبل ما نبدأ التجهيز. كلمنا على نفس رقم واتساب وقولنا الكود اللي ظهرلك، ونعدل اللي تحبه.',
  },
  {
    q: 'الدفع إزاي؟',
    a: 'فودافون كاش على الرقم اللي هيظهرلك في صفحة الدفع، أو إنستاباي. بترفع صورة التحويل وبنتأكد ونكمل.',
  },
  {
    q: 'الصور بتفضل خاصة؟',
    a: 'الصور مرفوعة في مكان خاص ومش ظاهرة لأي حد. اللي يشوفها بس هو اللي معاه اللينك بعد ما يفتح.',
  },
  {
    q: 'ممكن أطلب لحد بره مصر؟',
    a: 'أيوه، الهدية لينك — بيوصل لأي مكان في العالم. الدفع بس بيتحول من مصر.',
  },
];

export default function Home() {
  const featured = PACKAGES.find((p) => p.highlight) ?? PACKAGES[1];
  const previewTarget = new Date(Date.now() + 1000 * 60 * 60 * 29).toISOString();

  return (
    <>
      <Header />

      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="grain relative overflow-hidden pb-20 pt-32 sm:pt-40">
        <div className="glow-gold pointer-events-none absolute -top-40 left-1/2 h-[560px] w-[820px] -translate-x-1/2 opacity-70" />
        <div className="pointer-events-none absolute -left-32 top-64 h-72 w-72 rounded-full bg-gold/10 blur-[120px]" />

        <div className="container-x relative grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.06] px-4 py-1.5 text-[12.5px] text-gold-light">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              هدايا رقمية من مصر · {BRAND.handle}
            </div>

            <h1 className="text-balance font-display text-[38px] font-semibold leading-[1.22] text-cream sm:text-[54px] sm:leading-[1.18]">
              هدية تفتح في
              <br className="hidden sm:block" />
              <span className="gold-text"> اللحظة اللي تختارها</span>
            </h1>

            <p className="mt-6 max-w-lg text-[15.5px] leading-[1.9] text-cream/55 sm:text-[16.5px]">
              رسالتك، صورك، وأغنيتهم المفضلة في صفحة واحدة بتتصمم بإيد. تحدد اليوم والساعة، وإحنا نجهزها
              وتوصلها كرابط بيفتح في ثانيته بالظبط.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/order" className="btn-gold animate-pulseGold">
                ابدأ هديتك دلوقتي
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M19 12H5M11 18l-6-6 6-6" />
                </svg>
              </Link>
              <a href="#examples" className="btn-ghost">شوف هدية كمثال</a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-[12.5px] text-cream/40">
              <span className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#E0B04A" strokeWidth="2.2" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>
                تجهيز في ٢٤ ساعة
              </span>
              <span className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#E0B04A" strokeWidth="2.2" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>
                فودافون كاش وإنستاباي
              </span>
              <span className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#E0B04A" strokeWidth="2.2" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>
                لينك مش بيخلص
              </span>
            </div>
          </div>

          {/* preview card */}
          <div className="relative mx-auto w-full max-w-[420px]">
            <div className="absolute inset-0 -z-10 rounded-[36px] bg-gold/15 blur-3xl" />
            <div className="animate-floaty rounded-[30px] border border-gold/30 bg-gradient-to-b from-[#101827] to-[#0A0F18] p-6 shadow-card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11.5px] tracking-wide text-cream/40">هدية لـ</p>
                  <p className="mt-1 font-display text-[26px] font-semibold text-cream">سارة</p>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-full border border-gold/40 bg-gold/10">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="#E0B04A"><path d="M12 21s-7.5-4.7-7.5-9.6A4.4 4.4 0 0112 9.1a4.4 4.4 0 017.5 2.3C19.5 16.3 12 21 12 21z" /></svg>
                </div>
              </div>

              <div className="my-6 rounded-2xl border border-white/[0.07] bg-[#080D15] py-5">
                <p className="mb-4 text-center text-[11.5px] text-cream/35">بتفتح بعد</p>
                <Countdown target={previewTarget} size="sm" labels={false} />
              </div>

              <div className="mb-5 grid grid-cols-3 gap-2">
                {['from-[#2A3550] to-[#151C2B]', 'from-[#3A2E2A] to-[#1A1512]', 'from-[#233A36] to-[#101A18]'].map((g, i) => (
                  <div key={i} className={`aspect-square rounded-xl bg-gradient-to-br ${g} ring-1 ring-white/5`} />
                ))}
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                <div className="flex h-7 items-end gap-[3px]">
                  {[10, 18, 24, 14, 22, 11, 19].map((h, i) => (
                    <span key={i} className="w-[3px] rounded-full bg-gold/70" style={{ height: h }} />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-cream/85">تملي معاك</p>
                  <p className="text-[11px] text-cream/35">عمرو دياب</p>
                </div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#E0B04A"><path d="M8 5v14l11-7z" /></svg>
              </div>
            </div>
            <p className="mt-4 text-center text-[11.5px] text-cream/25">شكل الهدية اللي هيشوفها</p>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────── */}
      <section className="relative border-y border-white/[0.05] bg-navy-deep/60 py-20">
        <div className="container-x grid gap-10 sm:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 90}>
              <div className="flex gap-4">
                <div className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gold/25 bg-gold/[0.07]">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#E0B04A" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    {f.icon}
                  </svg>
                </div>
                <div>
                  <h3 className="font-display text-[16.5px] font-semibold text-cream">{f.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-[1.85] text-cream/45">{f.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── How ──────────────────────────────────────────── */}
      <section id="how" className="relative py-24">
        <div className="container-x">
          <Reveal>
            <div className="mb-14 max-w-xl">
              <p className="mb-3 text-[12.5px] tracking-[0.18em] text-gold/70">إزاي بتشتغل</p>
              <h2 className="font-display text-[30px] font-semibold leading-snug text-cream sm:text-[38px]">
                أربع خطوات، وهديتك جاهزة
              </h2>
            </div>
          </Reveal>

          <div className="grid gap-px overflow-hidden rounded-xl2 border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 70}>
                <div className="group h-full bg-navy p-7 transition-colors duration-500 hover:bg-navy-soft/70">
                  <span className="num font-display text-[13px] tracking-widest text-gold/60">{s.n}</span>
                  <h3 className="mt-6 font-display text-[17px] font-semibold text-cream">{s.title}</h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.85] text-cream/45">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Packages ─────────────────────────────────────── */}
      <section id="packages" className="relative border-y border-white/[0.05] bg-navy-deep/50 py-24">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-gold/[0.04] to-transparent" />
        <div className="container-x relative">
          <Reveal>
            <div className="mb-14 text-center">
              <p className="mb-3 text-[12.5px] tracking-[0.18em] text-gold/70">الباقات</p>
              <h2 className="font-display text-[30px] font-semibold text-cream sm:text-[38px]">اختار اللي يناسبك</h2>
              <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-cream/45">
                كل الباقات فيها لينك هدية بيفتح في الوقت اللي تحدده. الفرق في التفاصيل.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-5 lg:grid-cols-3">
            {PACKAGES.map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <div
                  className={`relative flex h-full flex-col rounded-xl2 border p-7 transition-transform duration-500 hover:-translate-y-1.5 ${
                    p.highlight
                      ? 'border-gold/45 bg-gradient-to-b from-gold/[0.09] to-transparent shadow-gold'
                      : 'border-white/[0.08] bg-navy/60'
                  }`}
                >
                  {p.highlight && (
                    <span className="absolute -top-3 right-7 rounded-full bg-gold px-3 py-1 text-[11px] font-bold text-navy">
                      الأكثر طلبًا
                    </span>
                  )}
                  <h3 className="font-display text-[19px] font-semibold text-cream">{p.name}</h3>
                  <p className="mt-1.5 text-[12.5px] text-cream/40">{p.tagline}</p>
                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="num font-display text-[40px] font-semibold text-cream">{p.price}</span>
                    <span className="text-[13px] text-cream/45">جنيه</span>
                  </div>
                  <div className="hairline my-6" />
                  <ul className="flex-1 space-y-3">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2.5 text-[13.5px] leading-relaxed text-cream/60">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={p.highlight ? '#E0B04A' : '#6B7280'} strokeWidth="2.4" strokeLinecap="round" className="mt-0.5 shrink-0">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/order?package=${p.id}`}
                    className={`mt-8 w-full ${p.highlight ? 'btn-gold' : 'btn-ghost'}`}
                  >
                    اطلب {p.name.replace('الهدية ', '')}
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Examples ─────────────────────────────────────── */}
      <section id="examples" className="relative py-24">
        <div className="container-x">
          <Reveal>
            <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-3 text-[12.5px] tracking-[0.18em] text-gold/70">أمثلة</p>
                <h2 className="font-display text-[30px] font-semibold text-cream sm:text-[38px]">شوف هدية حقيقية</h2>
              </div>
              <p className="max-w-xs text-[13.5px] leading-relaxed text-cream/40">
                دول أمثلة حقيقية على الموقع — اضغط على أي واحدة وشوف التجربة كاملة.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-3">
            {[
              { slug: 'demo-sara', name: 'سارة', note: 'عيد ميلاد · من أحمد', grad: 'from-[#2A3550] via-[#131B29] to-[#0A0F18]' },
              { slug: 'demo-omar', name: 'عمر', note: 'ذكرى جواز · من منة', grad: 'from-[#3A2E2A] via-[#1A1512] to-[#0A0F18]' },
              { slug: 'demo-nour', name: 'نور', note: 'تخرج · من أصحابها', grad: 'from-[#233A36] via-[#101A18] to-[#0A0F18]' },
            ].map((ex, i) => (
              <Reveal key={ex.slug} delay={i * 90}>
                <Link
                  href={`/g/${ex.slug}`}
                  className={`group relative block overflow-hidden rounded-xl2 border border-white/[0.08] bg-gradient-to-br ${ex.grad} p-7 transition-all duration-500 hover:border-gold/40`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] text-cream/35">هدية لـ</p>
                      <p className="mt-1 font-display text-[24px] font-semibold text-cream">{ex.name}</p>
                      <p className="mt-1 text-[11.5px] text-cream/35">{ex.note}</p>
                    </div>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 bg-gold/10">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="#E0B04A"><path d="M12 21s-7.5-4.7-7.5-9.6A4.4 4.4 0 0112 9.1a4.4 4.4 0 017.5 2.3C19.5 16.3 12 21 12 21z" /></svg>
                    </span>
                  </div>
                  <div className="mt-16 flex items-center gap-2 text-[12.5px] text-gold-light/80">
                    افتح الهدية
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="transition-transform duration-300 group-hover:-translate-x-1">
                      <path d="M19 12H5M11 18l-6-6 6-6" />
                    </svg>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────── */}
      <section id="faq" className="relative border-t border-white/[0.05] py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <div>
              <p className="mb-3 text-[12.5px] tracking-[0.18em] text-gold/70">أسئلة</p>
              <h2 className="font-display text-[30px] font-semibold leading-snug text-cream sm:text-[36px]">
                حاجة مش واضحة؟
              </h2>
              <p className="mt-4 text-[13.5px] leading-relaxed text-cream/45">
                لو سؤالك مش هنا، كلمنا على واتساب{' '}
                <a href={`https://wa.me/2${BRAND.vodafoneCash}`} dir="ltr" className="text-gold-light underline-offset-4 hover:underline">
                  {BRAND.vodafoneCash}
                </a>
              </p>
            </div>
          </Reveal>

          <div className="space-y-3">
            {FAQ.map((item, i) => (
              <Reveal key={item.q} delay={i * 60}>
                <details className="group rounded-2xl border border-white/[0.07] bg-navy-soft/40 px-5 py-4 transition-colors open:border-gold/25 open:bg-navy-soft/70">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14.5px] font-medium text-cream/85">
                    {item.q}
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/10 text-cream/40 transition-transform duration-300 group-open:rotate-45 group-open:border-gold/40 group-open:text-gold">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                    </span>
                  </summary>
                  <p className="mt-3 text-[13.5px] leading-[1.9] text-cream/50">{item.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-cream py-20 text-navy">
        <div className="container-x relative flex flex-col items-center text-center">
          <p className="text-[12.5px] tracking-[0.2em] text-navy/45">{BRAND.latin}</p>
          <h2 className="mt-4 max-w-xl font-display text-[30px] font-semibold leading-[1.35] sm:text-[42px]">
            في لحظة واحدة، تقدر تفرّح حد لسنين
          </h2>
          <p className="mt-4 max-w-md text-[14px] leading-relaxed text-navy/55">
            ابدأ من {egp(featured.price)} — وتجهز هدية بتفضل معاه.
          </p>
          <Link href="/order" className="btn-dark mt-8 !bg-navy !text-cream">
            اطلب هديتك
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
          </Link>
        </div>
      </section>

      <Footer />
    </>
  );
}
